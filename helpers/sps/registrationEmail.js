import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';
import { render } from '@react-email/render';
import RegistrationEmail from '../../react-email-starter/emails/sps-registration';
import { ATTENDEE_LABELS } from './registrants';
import { summitGraphql } from './graphql';
import { SPS_SITE_URL, TICKET_PRICE } from './public';

const FROM = '"Southeastern Packaging Summit" <bianca@packagingschool.com>';
const BCC = ['bianca@packagingschool.com', 'lars@packagingschool.com'];
const EVENT_START = '20270419T160000Z';
const EVENT_END = '20270420T163000Z';

const sesClient = new SESClient({
  region: 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWSACCESSKEYID,
    secretAccessKey: process.env.AWSSECRETACCESSKEY,
  },
});

function money(amount) {
  return `$${amount.toLocaleString('en-US')}`;
}

function registrationLabel(attendeeType) {
  if (attendeeType === 'sponsor') return 'Sponsor registration';
  if (attendeeType === 'provider') return 'Solution provider registration';
  return 'General registration';
}

function calendarLinks(dashboardUrl) {
  const title = 'Southeastern Packaging Summit';
  const location = 'Madren Conference Center, 230 Madren Center Drive, Clemson, SC 29634';
  const details = `Reception and tours on April 19, then the summit on April 20. All times Eastern. ${dashboardUrl}`;
  const encodedTitle = encodeURIComponent(title);
  const encodedLocation = encodeURIComponent(location);
  const encodedDetails = encodeURIComponent(details);
  return {
    google: `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodedTitle}&dates=${EVENT_START}/${EVENT_END}&location=${encodedLocation}&details=${encodedDetails}`,
    outlook: `https://outlook.live.com/calendar/0/action/compose?subject=${encodedTitle}&startdt=2027-04-19T12:00:00&enddt=2027-04-20T12:30:00&location=${encodedLocation}&body=${encodedDetails}`,
    yahoo: `https://calendar.yahoo.com/?v=60&title=${encodedTitle}&st=${EVENT_START}&et=${EVENT_END}&in_loc=${encodedLocation}&desc=${encodedDetails}`,
  };
}

function attendeeLabel(attendeeType) {
  if (attendeeType === 'provider') return ATTENDEE_LABELS.SOLUTIONPROVIDER;
  if (attendeeType === 'sponsor') return ATTENDEE_LABELS.SPONSOR;
  return ATTENDEE_LABELS.BRAND;
}

function chargedTotal(input, total) {
  if (!input.coupon) return TICKET_PRICE;
  return typeof total === 'number' ? total : 0;
}

function emailHtml(input, id, total) {
  const dashboardUrl = `${SPS_SITE_URL}/registrants/${id}`;
  return render(
    <RegistrationEmail
      firstName={input.firstName}
      lastName={input.lastName}
      email={input.email}
      phone={input.phone}
      company={input.company}
      jobTitle={input.jobTitle}
      attendeeLabel={attendeeLabel(input.attendeeType)}
      registrationLabel={registrationLabel(input.attendeeType)}
      ticketPrice={TICKET_PRICE}
      total={total}
      coupon={input.coupon}
      dashboardUrl={dashboardUrl}
      agendaUrl={`${SPS_SITE_URL}/agenda`}
      travelUrl={`${SPS_SITE_URL}/travel`}
      trackingUrl={`${SPS_SITE_URL}/api/email-open?id=${encodeURIComponent(id)}`}
      logoUrl={`${SPS_SITE_URL}/mark-on-dark.png`}
      calendars={calendarLinks(dashboardUrl)}
    />,
  );
}

function emailText(input, id, total) {
  const dashboardUrl = `${SPS_SITE_URL}/registrants/${id}`;
  const discount = TICKET_PRICE - total;
  return [
    `${input.firstName}, your registration for the Southeastern Packaging Summit has been received and is pending.`,
    `View your dashboard: ${dashboardUrl}`,
    `${registrationLabel(input.attendeeType)}: ${money(TICKET_PRICE)}/ticket`,
    input.coupon && discount > 0 ? `Voucher (${input.coupon}): -${money(discount)}` : '',
    `Paid: ${money(total)}${total === TICKET_PRICE ? '/ticket' : ''}`,
    'April 19–20, 2027 · Madren Conference Center, 230 Madren Center Drive, Clemson, SC 29634',
  ]
    .filter(Boolean)
    .join('\n');
}

async function markRegistrationEmailSent(id) {
  await summitGraphql(
    `mutation MarkSent($input: UpdateApsRegistrantInput!) {
      updateApsRegistrant(input: $input) { id }
    }`,
    {
      input: {
        id,
        registrationEmailSent: true,
        registrationEmailSentDate: new Date().toISOString(),
      },
    },
  );
}

export async function sendRegistrationEmail(input, id, total) {
  const charged = chargedTotal(input, total);
  const html = await Promise.resolve(emailHtml(input, id, charged));
  await sesClient.send(
    new SendEmailCommand({
      Source: FROM,
      Destination: {
        ToAddresses: [input.email],
        BccAddresses: BCC,
      },
      Message: {
        Subject: {
          Data: 'Southeastern Packaging Summit 2027 – Registration Received',
          Charset: 'UTF-8',
        },
        Body: {
          Html: { Data: html, Charset: 'UTF-8' },
          Text: { Data: emailText(input, id, charged), Charset: 'UTF-8' },
        },
      },
    }),
  );

  try {
    await markRegistrationEmailSent(id);
  } catch (error) {
    console.error('SPS registration email sent, but the sent flag was not saved', error);
  }
}
