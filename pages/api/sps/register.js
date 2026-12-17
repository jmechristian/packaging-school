import { sendRegistrationEmail } from '../../../helpers/sps/registrationEmail';
import { createRegistration, registrationInput } from '../../../helpers/sps/registrants';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const input = registrationInput(req.body || {});
  if (!input) return res.status(400).json({ error: 'Choose an attendee type.' });

  try {
    const result = await createRegistration(input);
    if (!result.ok) return res.status(result.status).json({ error: result.error });
    try {
      await sendRegistrationEmail(input, result.id, result.totalAmount);
    } catch (error) {
      console.error('SPS registration email failed', error);
    }
    return res.status(200).json({ id: result.id });
  } catch (error) {
    console.error('SPS registration failed', error);
    const message = error instanceof Error ? error.message : 'Could not save the registration.';
    return res.status(500).json({ error: message });
  }
}
