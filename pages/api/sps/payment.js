import Stripe from 'stripe';
import { checkDiscountCode } from '../../../helpers/sps/discount';
import { TICKET_PRICE } from '../../../helpers/sps/public';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) {
    return res.status(503).json({ error: 'Card checkout is not configured.' });
  }
  if (secret.startsWith('sk_test')) {
    return res.status(503).json({
      error: 'Live card checkout is not configured in this environment yet.',
    });
  }

  const amount = typeof req.body?.amount === 'number' ? req.body.amount : Number(req.body?.amount);
  const coupon = typeof req.body?.coupon === 'string' ? req.body.coupon.trim() : '';
  let expected = TICKET_PRICE;
  if (coupon) {
    const checked = await checkDiscountCode(coupon);
    if (!checked.ok) return res.status(400).json({ error: checked.error });
    expected = checked.amount;
  }
  if (!Number.isInteger(amount) || amount !== expected || expected <= 0) {
    return res.status(400).json({ error: 'Amount is required' });
  }

  const metadata = {};
  const incoming = req.body?.metadata && typeof req.body.metadata === 'object' ? req.body.metadata : {};
  for (const [key, value] of Object.entries(incoming)) {
    if (typeof value === 'string' && value.trim()) metadata[key] = value.trim().slice(0, 500);
  }

  try {
    const stripe = new Stripe(secret);
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency: 'usd',
      description:
        typeof req.body?.description === 'string'
          ? req.body.description.slice(0, 500)
          : 'SPS Registration',
      payment_method_types: ['card'],
      metadata,
    });
    return res.status(200).json({ clientSecret: paymentIntent.client_secret });
  } catch (error) {
    console.error('SPS payment error', error);
    const message = error instanceof Error ? error.message : 'Failed to initialize payment. Please try again.';
    return res.status(500).json({ error: message });
  }
}
