import Stripe from 'stripe';
import { checkDiscountCode, consumeDiscountCode } from './discount';
import { summitGraphql } from './graphql';
import { SPS_EVENT_ID, TICKET_PRICE } from './public';

const ATTENDEE_TYPES = {
  brand: 'BRAND',
  provider: 'SOLUTIONPROVIDER',
  sponsor: 'SPONSOR',
};

export const ATTENDEE_LABELS = {
  BRAND: 'Brand owners / packaging engineers / procurement',
  SOLUTIONPROVIDER: 'Solution provider',
  SPONSOR: 'Sponsor',
};

function text(value, max = 500) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

export function registrationInput(body) {
  const attendeeType = body?.attendeeType;
  if (attendeeType !== 'brand' && attendeeType !== 'provider' && attendeeType !== 'sponsor') {
    return null;
  }
  const interests = Array.isArray(body.interests)
    ? body.interests
        .filter((item) => typeof item === 'string')
        .map((item) => item.trim())
        .filter(Boolean)
        .slice(0, 24)
    : [];
  return {
    firstName: text(body.firstName, 80),
    lastName: text(body.lastName, 80),
    email: text(body.email, 160).toLowerCase(),
    phone: text(body.phone, 40),
    company: text(body.company, 160),
    jobTitle: text(body.jobTitle, 120),
    attendeeType,
    challenge: text(body.challenge, 2000),
    solution: text(body.solution, 2000),
    opportunity: text(body.opportunity, 2000),
    interests,
    otherInterest: text(body.otherInterest, 500),
    coupon: text(body.coupon, 80),
    terms: body.terms === true,
    paymentIntentId: text(body.paymentIntentId, 120) || null,
  };
}

function validate(input) {
  if (!input.firstName || !input.lastName || !input.phone || !input.company || !input.jobTitle) {
    return 'Fill in every contact field.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) return 'Enter a valid email.';
  if (!input.terms) return 'Accept the event terms to continue.';
  if (input.attendeeType === 'brand' && !input.challenge) {
    return 'Describe your current packaging challenge and what you are looking to accomplish at this event.';
  }
  if ((input.attendeeType === 'provider' || input.attendeeType === 'sponsor') && !input.solution) {
    return 'Describe your leading solutions and the types of packaging or services you offer.';
  }
  if (
    input.interests.some((item) => item === 'Other' || item === 'Other (describe)') &&
    !input.otherInterest
  ) {
    return 'Describe the other interest.';
  }
  return null;
}

async function emailTaken(email) {
  const data = await summitGraphql(
    `query Taken($email: String!, $eventId: ID!) {
      apsRegistrantsByEmail(email: $email, filter: { apsID: { eq: $eventId } }, limit: 1) { items { id } }
    }`,
    { email, eventId: SPS_EVENT_ID },
  );
  return (data.apsRegistrantsByEmail?.items ?? []).some(Boolean);
}

async function companyIdFor(name) {
  const found = await summitGraphql(
    `query FindCompany($name: String!) {
      listAPSCompanies(filter: { name: { eq: $name } }, limit: 5) { items { id name } }
    }`,
    { name },
  );
  const existing = (found.listAPSCompanies?.items ?? []).find((item) => item?.id);
  if (existing?.id) return existing.id;
  const created = await summitGraphql(
    `mutation CreateCompany($input: CreateAPSCompanyInput!) {
      createAPSCompany(input: $input) { id }
    }`,
    { input: { name } },
  );
  return created.createAPSCompany?.id ?? null;
}

async function paidIntent(paymentIntentId, expectedAmount) {
  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) throw new Error('Card checkout is not configured.');
  const stripe = new Stripe(secret);
  const intent = await stripe.paymentIntents.retrieve(paymentIntentId);
  const complete =
    intent.status === 'succeeded' ||
    intent.status === 'processing' ||
    intent.status === 'requires_capture';
  if (!complete || intent.amount !== expectedAmount * 100 || intent.currency !== 'usd') {
    throw new Error('Payment was not completed.');
  }
  return intent.id;
}

export async function createRegistration(input) {
  const invalid = validate(input);
  if (invalid) return { ok: false, status: 400, error: invalid };
  if (await emailTaken(input.email)) {
    return { ok: false, status: 409, error: 'This email is already registered' };
  }

  let discountCode = null;
  let totalAmount = TICKET_PRICE;
  if (input.coupon) {
    const checked = await checkDiscountCode(input.coupon);
    if (!checked.ok) return { ok: false, status: 400, error: checked.error };
    discountCode = input.coupon;
    totalAmount = checked.amount;
  }

  let paymentConfirmation = null;
  if (totalAmount > 0) {
    if (!input.paymentIntentId) {
      return { ok: false, status: 400, error: 'Payment was not completed.' };
    }
    paymentConfirmation = await paidIntent(input.paymentIntentId, totalAmount);
  }

  const companyId = await companyIdFor(input.company);
  const created = await summitGraphql(
    `mutation CreateRegistrant($input: CreateApsRegistrantInput!) {
      createApsRegistrant(input: $input) { id }
    }`,
    {
      input: {
        apsID: SPS_EVENT_ID,
        attendeeType: ATTENDEE_TYPES[input.attendeeType],
        status: 'PENDING',
        email: input.email,
        firstName: input.firstName,
        lastName: input.lastName,
        phone: input.phone,
        companyId,
        jobTitle: input.jobTitle,
        termsAccepted: true,
        interests: input.interests.length ? input.interests : null,
        otherInterest: input.otherInterest || null,
        packagingChallenge: input.attendeeType === 'brand' ? input.challenge : input.solution || null,
        buyerQuestion: input.attendeeType === 'provider' ? input.opportunity : null,
        totalAmount,
        discountCode,
        paymentConfirmation,
        sameAsAttendee: true,
      },
    },
  );
  const id = created.createApsRegistrant?.id;
  if (!id) throw new Error('Could not save the registration.');
  if (input.coupon) {
    const consumed = await consumeDiscountCode(input.coupon);
    if (!consumed.ok) console.error('SPS discount code was not counted', consumed.error);
  }
  return { ok: true, id, totalAmount };
}
