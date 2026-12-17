import { useState } from 'react';

const interests = [
  { id: 'attend', label: 'Attend' },
  { id: 'sponsor', label: 'Sponsor' },
  { id: 'speak', label: 'Speak' },
];

export default function InterestForm() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    company: '',
    interest: 'attend',
  });
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const [flyerUrl, setFlyerUrl] = useState('');
  const [flyerOpened, setFlyerOpened] = useState(false);

  const update = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    const flyerTab = window.open('', '_blank');
    setStatus('saving');
    setMessage('');
    try {
      const response = await fetch('/api/sps/interest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || 'Could not save your request.');
      }
      const nextFlyerUrl =
        typeof data.flyerUrl === 'string' && data.flyerUrl.startsWith('https://')
          ? data.flyerUrl
          : '';
      let opened = false;
      if (nextFlyerUrl && flyerTab && !flyerTab.closed) {
        try {
          flyerTab.location.replace(nextFlyerUrl);
          opened = true;
        } catch {
          flyerTab.close();
        }
      } else if (flyerTab && !flyerTab.closed) {
        flyerTab.close();
      }
      setFlyerUrl(nextFlyerUrl);
      setFlyerOpened(opened);
      setStatus('saved');
      setForm({ name: '', email: '', company: '', interest: 'attend' });
    } catch (error) {
      if (flyerTab && !flyerTab.closed) flyerTab.close();
      setStatus('error');
      setMessage(error.message);
    }
  };

  return (
    <div className='sps-interest'>
      {status === 'saved' ? (
        <>
          <p className='sps-kicker'>You are on the list</p>
          <h3>We will be in touch.</h3>
          <p>
            Details on attending and sponsoring will come to the email you shared.
            {flyerOpened ? ' The flyer is open in a new tab.' : ' Open the flyer below.'}
          </p>
          {flyerUrl ? (
            <a href={flyerUrl} target='_blank' rel='noopener noreferrer'>
              Open the flyer
            </a>
          ) : null}
        </>
      ) : (
        <form onSubmit={submit}>
          <p className='sps-kicker'>Stay informed</p>
          <h3>Tell us how you want to take part.</h3>
          <p>Submit to download additional information about the event.</p>
          <label>
            Name
            <input required type='text' value={form.name} onChange={update('name')} autoComplete='name' />
          </label>
          <label>
            Email
            <input required type='email' value={form.email} onChange={update('email')} autoComplete='email' />
          </label>
          <label>
            Company
            <input type='text' value={form.company} onChange={update('company')} autoComplete='organization' />
          </label>
          <fieldset>
            <legend>I want to</legend>
            <div>
              {interests.map((item) => (
                <label key={item.id} className='sps-choice'>
                  <input
                    type='radio'
                    name='interest'
                    value={item.id}
                    checked={form.interest === item.id}
                    onChange={update('interest')}
                  />
                  {item.label}
                </label>
              ))}
            </div>
          </fieldset>
          {message ? <p className='sps-error'>{message}</p> : null}
          <button type='submit' disabled={status === 'saving'}>
            {status === 'saving' ? 'Sending...' : 'Keep me informed'}
          </button>
        </form>
      )}
      <style jsx>{`
        .sps-interest {
          background: #f7f4ef;
          color: #071e36;
          padding: 28px 22px;
          border-radius: 18px;
          font-family: inherit;
        }
        .sps-kicker {
          margin: 0 0 8px;
          color: #e05020;
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
        }
        h3 {
          margin: 0 0 8px;
          font-family: inherit;
          font-size: 1.8rem;
          letter-spacing: -0.03em;
          line-height: 1.1;
        }
        p {
          margin: 0 0 16px;
          color: #536569;
          line-height: 1.5;
        }
        form {
          display: grid;
          gap: 12px;
        }
        label,
        legend {
          display: flex;
          flex-direction: column;
          gap: 6px;
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #536569;
        }
        input[type='text'],
        input[type='email'] {
          min-height: 46px;
          border: 1px solid #d9dfdb;
          padding: 0 12px;
          font: inherit;
          font-size: 1rem;
          letter-spacing: 0;
          text-transform: none;
          color: #071e36;
          font-weight: 500;
        }
        fieldset {
          border: 0;
          margin: 0;
          padding: 0;
        }
        fieldset div {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .sps-choice {
          flex-direction: row;
          align-items: center;
          text-transform: none;
          letter-spacing: 0;
          font-size: 0.95rem;
          font-weight: 600;
          color: #071e36;
          border: 1px solid #d9dfdb;
          padding: 8px 12px;
        }
        button,
        a {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-height: 48px;
          padding: 0 18px;
          border-radius: 999px;
          background: #e05020;
          color: #fff;
          font-weight: 700;
          text-decoration: none;
          border: 0;
          cursor: pointer;
          width: fit-content;
        }
        button:disabled {
          opacity: 0.7;
        }
        .sps-error {
          color: #ae3e18;
        }
      `}</style>
    </div>
  );
}
