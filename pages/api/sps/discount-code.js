import { checkDiscountCode } from '../../../helpers/sps/discount';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const result = await checkDiscountCode(
    typeof req.body?.code === 'string' ? req.body.code : '',
  );
  if (!result.ok) return res.status(400).json({ error: result.error });
  return res.status(200).json({ ok: true, amount: result.amount });
}
