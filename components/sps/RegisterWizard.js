import { useRef, useState } from 'react';
import RegistrationCheckout from './RegistrationCheckout';
import { SPS_TERMS_URL, TICKET_PRICE, registrantUrl } from '../../helpers/sps/public';

const steps = ['Contact', 'Interests', 'Payment', 'Confirmation'];
const ticketLabel = `$${TICKET_PRICE.toLocaleString('en-US')}/ticket`;

const attendeeTypes = [
  {
    id: 'brand',
    label: 'Brand owners / packaging engineers / procurement',
    limit: '',
  },
  {
    id: 'provider',
    label: 'Solution provider',
    limit: '1 registration per solution provider company.',
  },
  {
    id: 'sponsor',
    label: 'Sponsor',
    limit: 'Up to 3 registrations per company.',
  },
];

const brandPrompt =
  'Describe your current packaging challenge and what you are looking to accomplish at this event';
const solutionPrompt =
  'Describe your leading solution(s) and the types of packaging or services you offer';

const otherInterest = 'Other (describe)';

const interests = [
  'Paper and corrugated',
  'Plastics (e.g. bottles, films, bags, trays, foam)',
  'Metals (e.g. aluminum and steel cans, foil, and metal drums)',
  'Glass (e.g. bottles, jars)',
  'Wood (e.g. pallets, crates)',
  'Order assembly and fulfillment',
  '3rd party logistics',
  'Co-packaging / co-manufacturing',
  'Small-batch production / pilot plants',
  'Reusable packaging',
  'Protective packaging and dunnage',
  'Returnable packaging and tracking',
  'Bio-based materials',
  'Product and package testing',
  'Medical packaging',
  'Package design and/or prototyping',
  'Printing and color alignment',
  otherInterest,
];

const empty = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  company: '',
  jobTitle: '',
  attendeeType: 'brand',
  challenge: '',
  solution: '',
  interests: [],
  otherInterest: '',
  coupon: '',
  terms: false,
};

export default function RegisterWizard() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [discountApplied, setDiscountApplied] = useState(false);
  const [discountAmount, setDiscountAmount] = useState(null);
  const [checkingCode, setCheckingCode] = useState(false);
  const [paymentIntentId, setPaymentIntentId] = useState(null);
  const [covered, setCovered] = useState(false);
  const [registrantId, setRegistrantId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const savingRef = useRef(false);
  const checkedOut = Boolean(paymentIntentId) || covered;
  const amountDue = discountApplied ? discountAmount ?? 0 : TICKET_PRICE;
  const selected = attendeeTypes.find((type) => type.id === form.attendeeType) || attendeeTypes[0];

  function update(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  }

  function toggleInterest(value) {
    setForm((current) => {
      const selectedInterest = current.interests.includes(value);
      return {
        ...current,
        interests: selectedInterest
          ? current.interests.filter((item) => item !== value)
          : [...current.interests, value],
        otherInterest: value === otherInterest && selectedInterest ? '' : current.otherInterest,
      };
    });
  }

  function validate(index) {
    const next = {};
    if (index === 0) {
      if (!form.firstName.trim()) next.firstName = 'First name is required.';
      if (!form.lastName.trim()) next.lastName = 'Last name is required.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = 'Enter a valid email.';
      if (!form.phone.trim()) next.phone = 'Phone number is required.';
      if (!form.company.trim()) next.company = 'Company name is required.';
      if (!form.jobTitle.trim()) next.jobTitle = 'Job title is required.';
      if (form.attendeeType === 'brand' && !form.challenge.trim()) next.challenge = brandPrompt + '.';
      if ((form.attendeeType === 'provider' || form.attendeeType === 'sponsor') && !form.solution.trim()) {
        next.solution = solutionPrompt + '.';
      }
    }
    if (index === 1 && form.interests.includes(otherInterest) && !form.otherInterest.trim()) {
      next.otherInterest = 'Describe the other interest.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function continueStep() {
    if (!validate(step)) return;
    setStep((value) => Math.min(2, value + 1));
  }

  function changeCoupon(value) {
    update('coupon', value);
    if (discountApplied) {
      setDiscountApplied(false);
      setDiscountAmount(null);
    }
  }

  async function applyDiscount() {
    if (checkedOut) return;
    if (!form.coupon.trim()) {
      setErrors((current) => ({ ...current, coupon: 'Please enter a voucher code' }));
      setDiscountApplied(false);
      return;
    }
    setCheckingCode(true);
    try {
      const response = await fetch('/api/sps/discount-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: form.coupon }),
      });
      const data = await response.json();
      if (!response.ok || typeof data.amount !== 'number') {
        setDiscountApplied(false);
        setDiscountAmount(null);
        setErrors((current) => ({ ...current, coupon: data.error || 'Invalid voucher code' }));
        return;
      }
      setDiscountAmount(data.amount);
      setDiscountApplied(true);
      setForm((current) => ({ ...current, coupon: current.coupon.trim() }));
      setErrors((current) => {
        if (!current.coupon) return current;
        const next = { ...current };
        delete next.coupon;
        return next;
      });
    } catch {
      setDiscountApplied(false);
      setDiscountAmount(null);
      setErrors((current) => ({ ...current, coupon: 'Could not check that code. Try again.' }));
    } finally {
      setCheckingCode(false);
    }
  }

  function removeDiscount() {
    if (checkedOut) return;
    setDiscountApplied(false);
    setDiscountAmount(null);
    update('coupon', '');
  }

  function requireTerms() {
    if (form.terms) return true;
    setErrors((current) => ({ ...current, terms: 'Accept the event terms to continue.' }));
    return false;
  }

  async function completeRegistration(intentId) {
    if (savingRef.current || registrantId) return;
    savingRef.current = true;
    setSaving(true);
    setSaveError('');
    try {
      const response = await fetch('/api/sps/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          phone: form.phone,
          company: form.company,
          jobTitle: form.jobTitle,
          attendeeType: form.attendeeType,
          challenge: form.challenge,
          solution: form.solution,
          opportunity: '',
          interests: form.interests,
          otherInterest: form.otherInterest,
          coupon: discountApplied ? form.coupon : '',
          terms: form.terms,
          paymentIntentId: intentId,
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.id) throw new Error(data.error || 'Could not save the registration.');
      setRegistrantId(data.id);
      setStep(3);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Could not save the registration.');
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  const priceText =
    amountDue === TICKET_PRICE ? ticketLabel : `$${amountDue.toLocaleString('en-US')}`;

  return (
    <div className='sps-wizard'>
      <div className='sps-wizard-top'>
        <p>Southeastern Packaging Summit</p>
        <strong>{priceText}</strong>
      </div>
      <ol>
        {steps.map((label, index) => {
          const active = index === step;
          const done = index < step;
          return (
            <li key={label}>
              <button
                type='button'
                onClick={() => {
                  if (index < step) setStep(index);
                }}
                className={active ? 'is-active' : done ? 'is-done' : ''}
              >
                <span>{index + 1}</span>
                {label}
              </button>
            </li>
          );
        })}
      </ol>

      {step === 0 ? (
        <div className='sps-grid'>
          <Field label='First name' value={form.firstName} error={errors.firstName} onChange={(value) => update('firstName', value)} />
          <Field label='Last name' value={form.lastName} error={errors.lastName} onChange={(value) => update('lastName', value)} />
          <Field label='Email address' type='email' value={form.email} error={errors.email} onChange={(value) => update('email', value)} />
          <Field label='Phone number' type='tel' value={form.phone} error={errors.phone} onChange={(value) => update('phone', value)} />
          <Field label='Company name' value={form.company} error={errors.company} onChange={(value) => update('company', value)} />
          <Field label='Job title' value={form.jobTitle} error={errors.jobTitle} onChange={(value) => update('jobTitle', value)} />
          <fieldset className='sps-span'>
            <legend>Attendee type</legend>
            <div className='sps-choices'>
              {attendeeTypes.map((type) => (
                <label key={type.id} className={form.attendeeType === type.id ? 'is-on' : ''}>
                  <input
                    type='radio'
                    name='attendeeType'
                    checked={form.attendeeType === type.id}
                    onChange={() => update('attendeeType', type.id)}
                  />
                  <span>
                    <strong>{type.label}</strong>
                    {type.limit ? <em>{type.limit}</em> : null}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className='sps-span'>
            {form.attendeeType === 'brand' ? (
              <TextArea label={brandPrompt} value={form.challenge} error={errors.challenge} onChange={(value) => update('challenge', value)} />
            ) : (
              <TextArea label={solutionPrompt} value={form.solution} error={errors.solution} onChange={(value) => update('solution', value)} />
            )}
          </div>
        </div>
      ) : null}

      {step === 1 ? (
        <fieldset>
          <legend>Interest areas</legend>
          <div className='sps-interests'>
            {interests.map((item) => (
              <label key={item} className={form.interests.includes(item) ? 'is-on' : ''}>
                <input
                  type='checkbox'
                  checked={form.interests.includes(item)}
                  onChange={() => toggleInterest(item)}
                />
                {item}
              </label>
            ))}
          </div>
          {form.interests.includes(otherInterest) ? (
            <div className='sps-other'>
              <Field
                label='Please describe'
                value={form.otherInterest}
                error={errors.otherInterest}
                onChange={(value) => update('otherInterest', value)}
              />
            </div>
          ) : null}
        </fieldset>
      ) : null}

      {step === 2 ? (
        <div className='sps-pay'>
          <div className='sps-summary'>
            <div className='sps-summary-row'>
              <span>Registration</span>
              {discountApplied && amountDue < TICKET_PRICE ? (
                <strong>
                  <s>{ticketLabel}</s> ${amountDue.toLocaleString('en-US')}
                </strong>
              ) : (
                <strong>{priceText}</strong>
              )}
            </div>
            {discountApplied ? <p>Voucher ({form.coupon})</p> : null}
            <div className='sps-summary-total'>
              <span>Total</span>
              <strong>{priceText}</strong>
            </div>
            {selected.limit ? <p>{selected.limit}</p> : null}
          </div>
          <div>
            <span className='sps-label'>Voucher code</span>
            <div className='sps-code'>
              <input
                value={form.coupon}
                onChange={(event) => changeCoupon(event.target.value)}
                disabled={discountApplied || checkedOut}
                placeholder='Enter code'
              />
              {discountApplied ? (
                <button type='button' onClick={removeDiscount} disabled={checkedOut}>
                  Remove
                </button>
              ) : (
                <button type='button' className='is-dark' onClick={applyDiscount} disabled={checkingCode || checkedOut}>
                  {checkingCode ? 'Checking…' : 'Apply'}
                </button>
              )}
            </div>
            {errors.coupon ? <p className='sps-error'>{errors.coupon}</p> : null}
            {discountApplied ? <p className='sps-applied'>Code applied. Registration is {priceText}.</p> : null}
          </div>
          <label className='sps-terms'>
            <input
              type='checkbox'
              checked={form.terms}
              onChange={(event) => update('terms', event.target.checked)}
            />
            <span>
              I agree to the{' '}
              <a href={SPS_TERMS_URL} target='_blank' rel='noopener noreferrer'>
                event terms
              </a>
              .
            </span>
          </label>
          {errors.terms ? <p className='sps-error'>{errors.terms}</p> : null}
          <RegistrationCheckout
            key={amountDue}
            amount={amountDue}
            coupon={discountApplied ? form.coupon : ''}
            payer={{
              firstName: form.firstName,
              lastName: form.lastName,
              email: form.email,
              phone: form.phone,
              company: form.company,
              attendeeType: selected.label,
            }}
            locked={checkedOut}
            accepted={form.terms}
            onNeedTerms={requireTerms}
            onCovered={() => {
              setCovered(true);
              void completeRegistration(null);
            }}
            onPaid={(id) => {
              setPaymentIntentId(id);
              void completeRegistration(id);
            }}
          />
          {saveError ? <p className='sps-error'>{saveError}</p> : null}
          {checkedOut && !registrantId ? (
            <button type='button' className='sps-save' onClick={() => void completeRegistration(paymentIntentId)} disabled={saving}>
              {saving ? 'Saving registration…' : 'Save registration'}
            </button>
          ) : null}
        </div>
      ) : null}

      {step === 3 && registrantId ? (
        <Confirmation
          registrantId={registrantId}
          name={`${form.firstName} ${form.lastName}`.trim()}
          email={form.email}
          phone={form.phone}
          company={form.company}
          jobTitle={form.jobTitle}
          attendee={selected.label}
          discountCode={discountApplied ? form.coupon : ''}
          amountDue={amountDue}
        />
      ) : null}

      <div className='sps-nav'>
        <button
          type='button'
          className='sps-back'
          onClick={() => setStep((value) => Math.max(0, value - 1))}
          disabled={step === 0 || Boolean(registrantId)}
        >
          Back
        </button>
        {step < 2 ? (
          <button type='button' className='sps-next' onClick={continueStep}>
            Continue
          </button>
        ) : null}
      </div>

      <style jsx>{`
        .sps-wizard {
          background: #f7f4ef;
          border-radius: 18px;
          padding: 24px 20px 20px;
          color: #071e36;
          font-family: inherit;
        }
        .sps-wizard-top {
          display: flex;
          justify-content: space-between;
          gap: 16px;
          align-items: flex-end;
        }
        .sps-wizard-top p {
          margin: 0;
          font-size: 0.78rem;
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #536569;
        }
        .sps-wizard-top strong {
          font-family: inherit;
          font-size: 1.8rem;
          letter-spacing: -0.03em;
        }
        ol {
          list-style: none;
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 8px;
          margin: 22px 0 0;
          padding: 0;
        }
        ol button {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 8px;
          border: 0;
          background: #f3f6f4;
          color: #071e36;
          text-align: left;
          padding: 10px;
          font: inherit;
          font-size: 0.68rem;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          cursor: pointer;
        }
        ol button span {
          width: 24px;
          height: 24px;
          display: grid;
          place-items: center;
          border-radius: 999px;
          background: #fff;
          flex: none;
        }
        ol button.is-active {
          background: #15345e;
          color: #fff;
        }
        ol button.is-active span {
          background: #e05020;
          color: #fff;
        }
        ol button.is-done span {
          background: #15345e;
          color: #fff;
        }
        .sps-grid,
        .sps-pay,
        fieldset {
          margin-top: 28px;
        }
        .sps-grid {
          display: grid;
          gap: 16px;
        }
        fieldset {
          border: 0;
          margin-left: 0;
          margin-right: 0;
          padding: 0;
        }
        legend,
        .sps-label {
          display: block;
          margin-bottom: 8px;
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #536569;
        }
        .sps-choices,
        .sps-interests {
          display: grid;
          gap: 8px;
        }
        .sps-choices label,
        .sps-interests label,
        .sps-terms {
          display: flex;
          gap: 10px;
          align-items: flex-start;
          border: 1px solid #d9dfdb;
          padding: 12px 14px;
          cursor: pointer;
        }
        .sps-choices label.is-on,
        .sps-interests label.is-on {
          border-color: #e05020;
          background: rgba(233, 106, 54, 0.08);
        }
        .sps-choices strong,
        .sps-choices em {
          display: block;
          font-style: normal;
        }
        .sps-choices em {
          margin-top: 4px;
          color: #536569;
          font-size: 0.92rem;
        }
        .sps-other {
          margin-top: 14px;
        }
        .sps-summary {
          background: #f3f6f4;
          padding: 18px;
        }
        .sps-summary-row,
        .sps-summary-total {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          align-items: baseline;
        }
        .sps-summary s {
          margin-right: 8px;
          color: #8aa;
          font-weight: 500;
        }
        .sps-summary-total {
          margin-top: 14px;
          padding-top: 14px;
          border-top: 1px solid #d9dfdb;
          font-family: inherit;
          font-size: 1.4rem;
        }
        .sps-summary p,
        .sps-applied {
          margin: 8px 0 0;
          color: #536569;
        }
        .sps-code {
          display: flex;
          gap: 8px;
        }
        .sps-code input {
          flex: 1;
          min-height: 48px;
          border: 1px solid #d9dfdb;
          padding: 0 12px;
          font: inherit;
        }
        .sps-code button,
        .sps-next,
        .sps-save {
          border: 0;
          border-radius: 999px;
          background: #e05020;
          color: #fff;
          min-height: 48px;
          padding: 0 18px;
          font: inherit;
          font-weight: 700;
          cursor: pointer;
        }
        .sps-code button.is-dark,
        .sps-next,
        .sps-save {
          background: #15345e;
          color: #f8faf7;
        }
        .sps-code button:disabled,
        .sps-save:disabled,
        .sps-back:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }
        .sps-terms {
          margin-top: 4px;
        }
        .sps-terms a {
          color: #15345e;
          font-weight: 700;
        }
        .sps-error {
          margin: 8px 0 0;
          color: #ae3e18;
        }
        .sps-pay {
          display: grid;
          gap: 18px;
        }
        .sps-nav {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          margin-top: 28px;
        }
        .sps-back {
          border: 0;
          background: transparent;
          color: #071e36;
          font: inherit;
          font-weight: 700;
          cursor: pointer;
        }
        @media (min-width: 800px) {
          .sps-wizard {
            padding: 32px;
          }
          .sps-grid {
            grid-template-columns: 1fr 1fr;
          }
          .sps-span,
          .sps-grid :global(.sps-span) {
            grid-column: 1 / -1;
          }
          .sps-interests {
            grid-template-columns: 1fr 1fr;
          }
        }
        @media (max-width: 720px) {
          ol {
            grid-template-columns: 1fr 1fr;
          }
          .sps-code {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
}

function Field({ label, value, onChange, type = 'text', error }) {
  const id = label.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return (
    <label htmlFor={id} className='sps-field sps-span-auto'>
      <span>{label}</span>
      <input id={id} type={type} value={value} onChange={(event) => onChange(event.target.value)} aria-invalid={Boolean(error)} />
      {error ? <em>{error}</em> : null}
      <style jsx>{`
        label {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        span {
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #536569;
        }
        input {
          min-height: 48px;
          border: 1px solid #d9dfdb;
          padding: 0 12px;
          font: inherit;
          font-size: 1rem;
          color: #071e36;
        }
        em {
          color: #ae3e18;
          font-style: normal;
          font-size: 0.92rem;
        }
      `}</style>
    </label>
  );
}

function TextArea({ label, value, onChange, error }) {
  const id = label.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return (
    <label htmlFor={id} className='sps-span'>
      <span>{label}</span>
      <textarea id={id} rows={4} value={value} onChange={(event) => onChange(event.target.value)} aria-invalid={Boolean(error)} />
      {error ? <em>{error}</em> : null}
      <style jsx>{`
        label {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        span {
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #536569;
        }
        textarea {
          border: 1px solid #d9dfdb;
          padding: 12px;
          font: inherit;
          font-size: 1rem;
          color: #071e36;
          resize: vertical;
        }
        em {
          color: #ae3e18;
          font-style: normal;
          font-size: 0.92rem;
        }
      `}</style>
    </label>
  );
}

function Confirmation({ registrantId, name, email, phone, company, jobTitle, attendee, discountCode, amountDue }) {
  const registrationLabel =
    attendee === 'Sponsor'
      ? 'Sponsor registration'
      : attendee === 'Solution provider'
        ? 'Solution provider registration'
        : 'General registration';
  const due = amountDue === TICKET_PRICE ? ticketLabel : `$${amountDue.toLocaleString('en-US')}`;
  return (
    <div className='sps-done'>
      <div className='sps-done-banner'>
        <div>
          <h2>Registration complete</h2>
          <p className='sps-kicker'>Southeastern Packaging Summit · April 19–20, 2027</p>
          <p>A confirmation email will be sent shortly. The receipt is below, and your dashboard has the same details.</p>
        </div>
        <div className='sps-done-actions'>
          <a href={registrantUrl(registrantId)}>View registrant dashboard</a>
          <button type='button' onClick={() => window.print()}>
            Print invoice
          </button>
        </div>
      </div>
      <div className='sps-invoice'>
        <header>
          <div>
            <h3>Registration invoice</h3>
            <p>Southeastern Packaging Summit · April 19–20, 2027</p>
          </div>
          <span>#{registrantId}</span>
        </header>
        <div className='sps-invoice-grid'>
          <div>
            <h4>Registrant</h4>
            <p>{name}</p>
            <p>{email}</p>
            <p>{company}</p>
            <p>{jobTitle}</p>
            <p>{phone}</p>
            <p>
              <strong>Type:</strong> {attendee}
            </p>
          </div>
          <div>
            <h4>Itemized charges</h4>
            <table>
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Qty</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    {registrationLabel} – {name}
                  </td>
                  <td>1</td>
                  <td>{ticketLabel}</td>
                </tr>
              </tbody>
            </table>
            <div className='sps-invoice-total'>
              <p>
                <span>Subtotal</span>
                <span>{ticketLabel}</span>
              </p>
              {discountCode && amountDue < TICKET_PRICE ? (
                <p>
                  <span>Voucher ({discountCode})</span>
                  <span>-${(TICKET_PRICE - amountDue).toLocaleString('en-US')}</span>
                </p>
              ) : null}
              <p className='is-due'>
                <span>Total due</span>
                <span>{due}</span>
              </p>
            </div>
          </div>
        </div>
      </div>
      <style jsx>{`
        .sps-done {
          margin-top: 28px;
          display: grid;
          gap: 18px;
        }
        .sps-done-banner {
          background: #15345e;
          color: #f8faf7;
          padding: 28px 22px;
          display: grid;
          gap: 18px;
        }
        h2,
        h3,
        h4,
        p {
          margin: 0;
        }
        h2 {
          font-family: inherit;
          font-size: 2rem;
          letter-spacing: -0.03em;
        }
        .sps-kicker {
          margin-top: 8px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          font-size: 0.72rem;
          font-weight: 700;
          color: #f1e3b8;
        }
        .sps-done-banner p:last-child {
          margin-top: 12px;
          max-width: 36rem;
          color: rgba(248, 250, 247, 0.82);
        }
        .sps-done-actions {
          display: grid;
          gap: 10px;
        }
        .sps-done-actions a,
        .sps-done-actions button {
          display: block;
          text-align: center;
          text-decoration: none;
          min-height: 48px;
          line-height: 48px;
          font-weight: 700;
        }
        .sps-done-actions a {
          border-radius: 999px;
          background: #e05020;
          color: #fff;
        }
        .sps-done-actions button {
          border: 1px solid rgba(248, 250, 247, 0.35);
          border-radius: 999px;
          background: transparent;
          color: #f8faf7;
          cursor: pointer;
          font: inherit;
          font-weight: 700;
        }
        .sps-invoice {
          border: 1px solid #d9dfdb;
        }
        .sps-invoice header {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          padding: 16px 18px;
          border-bottom: 1px solid #d9dfdb;
        }
        .sps-invoice header p,
        .sps-invoice header span {
          color: #536569;
          font-size: 0.92rem;
        }
        .sps-invoice-grid {
          display: grid;
          gap: 20px;
          padding: 18px;
        }
        h4 {
          margin-bottom: 8px;
        }
        .sps-invoice p {
          color: #3d5552;
          line-height: 1.45;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.95rem;
        }
        th,
        td {
          padding: 8px 6px;
          text-align: left;
          border-bottom: 1px solid #d9dfdb;
        }
        th:nth-child(2),
        th:nth-child(3),
        td:nth-child(2),
        td:nth-child(3) {
          text-align: right;
        }
        .sps-invoice-total {
          background: #f3f6f4;
          padding: 12px;
        }
        .sps-invoice-total p {
          display: flex;
          justify-content: space-between;
          margin-top: 4px;
        }
        .is-due {
          margin-top: 8px;
          padding-top: 8px;
          border-top: 1px solid #d9dfdb;
          font-weight: 700;
          color: #071e36;
        }
        @media (min-width: 800px) {
          .sps-done-banner,
          .sps-invoice-grid {
            grid-template-columns: 1.4fr 0.8fr;
            align-items: center;
          }
          .sps-invoice-grid {
            align-items: start;
          }
        }
      `}</style>
    </div>
  );
}
