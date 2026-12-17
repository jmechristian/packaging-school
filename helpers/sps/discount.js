import { summitGraphql } from './graphql';
import { SPS_EVENT_ID, TICKET_PRICE } from './public';

const QUERY = /* GraphQL */ `
  query SPSCodes($eventId: ID!, $nextToken: String) {
    aPSCodesByEventId(eventId: $eventId, limit: 200, nextToken: $nextToken) {
      items {
        id
        code
        limit
        used
        amount
      }
      nextToken
    }
  }
`;

const CODE_READ = /* GraphQL */ `
  query GetSPSCode($id: ID!) {
    getAPSCode(id: $id) {
      id
      used
      limit
    }
  }
`;

const CODE_UPDATE = /* GraphQL */ `
  mutation UseSPSCode($input: UpdateAPSCodeInput!) {
    updateAPSCode(input: $input) {
      id
      used
    }
  }
`;

export function normalizeDiscountCode(code) {
  return String(code || '')
    .trim()
    .replace(/[\u2010-\u2015\u2212]/g, '-')
    .replace(/\s*-\s*/g, '-')
    .toLowerCase();
}

function dueAmount(amount) {
  if (amount == null) return { ok: true, amount: 0 };
  if (!Number.isInteger(amount) || amount < 0 || amount > TICKET_PRICE) {
    return { ok: false, error: 'This code does not have a valid amount.' };
  }
  return { ok: true, amount };
}

async function findDiscountCode(raw) {
  const normalized = normalizeDiscountCode(raw);
  if (!normalized) return { ok: false, error: 'Please enter a voucher code' };

  let nextToken = null;
  try {
    do {
      const data = await summitGraphql(QUERY, {
        eventId: SPS_EVENT_ID,
        nextToken,
      });
      const page = data.aPSCodesByEventId;
      const match = (page?.items ?? []).find(
        (item) => item?.code && normalizeDiscountCode(item.code) === normalized,
      );
      if (match) {
        const used = match.used || 0;
        if (match.limit != null && used + 1 > match.limit) {
          return {
            ok: false,
            error: `This code has reached its usage limit (${used}/${match.limit} used)`,
          };
        }
        const priced = dueAmount(match.amount);
        if (!priced.ok) return priced;
        return {
          ok: true,
          match: {
            id: match.id,
            code: match.code || String(raw).trim(),
            limit: match.limit ?? null,
            used,
            amount: priced.amount,
          },
        };
      }
      nextToken = page?.nextToken || null;
    } while (nextToken);

    return { ok: false, error: 'Invalid voucher code' };
  } catch (error) {
    console.error('SPS discount code lookup failed', error);
    return { ok: false, error: 'Could not check that code. Try again.' };
  }
}

export async function checkDiscountCode(raw) {
  const found = await findDiscountCode(raw);
  if (!found.ok) return found;
  return { ok: true, amount: found.match.amount, code: found.match.code };
}

export async function consumeDiscountCode(raw) {
  const found = await findDiscountCode(raw);
  if (!found.ok) return found;

  const latest = await summitGraphql(CODE_READ, { id: found.match.id });
  const code = latest.getAPSCode;
  if (!code?.id) return { ok: false, error: 'Invalid voucher code' };
  const used = code.used || 0;
  if (code.limit != null && used + 1 > code.limit) {
    return {
      ok: false,
      error: `This code has reached its usage limit (${used}/${code.limit} used)`,
    };
  }
  await summitGraphql(CODE_UPDATE, {
    input: { id: code.id, used: used + 1 },
  });
  return { ok: true, code: found.match.code };
}
