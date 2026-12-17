import { useMemo, useState } from 'react';
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const liveKey = publishableKey && publishableKey.startsWith('pk_live') ? publishableKey : '';
const stripePromise = liveKey ? loadStripe(liveKey) : null;

export default function RegistrationCheckout({
  amount,
  coupon,
  payer,
  locked,
  accepted,
  onNeedTerms,
  onCovered,
  onPaid,
}) {
  const [clientSecret, setClientSecret] = useState(null);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');

  const options = useMemo(() => {
    if (!clientSecret) return undefined;
    return {
      clientSecret,
      appearance: {
        theme: 'stripe',
        variables: {
          colorPrimary: '#15345e',
          colorText: '#071e36',
          borderRadius: '3px',
          fontFamily: 'Montserrat, sans-serif',
        },
      },
    };
  }, [clientSecret]);

  async function startPayment() {
    if (!accepted) {
      onNeedTerms();
      return;
    }
    if (!stripePromise) {
      setError('Live card checkout is not configured in this environment yet.');
      return;
    }
    setStarting(true);
    setError('');
    try {
      const response = await fetch('/api/sps/payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount,
          currency: 'usd',
          coupon: coupon || '',
          description: `SPS Registration ${payer.lastName} -- ${payer.attendeeType}`,
          metadata: {
            firstName: payer.firstName,
            lastName: payer.lastName,
            attendeeType: payer.attendeeType,
            email: payer.email.trim().toLowerCase(),
            phone: payer.phone,
            companyName: payer.company,
          },
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.clientSecret) {
        throw new Error(data.error || 'Unable to initialize payment');
      }
      setClientSecret(data.clientSecret);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to initialize payment. Please try again.');
    } finally {
      setStarting(false);
    }
  }

  if (locked) {
    return <p className='sps-pay-note'>This registration is already checked out. Continue to the review.</p>;
  }

  if (amount === 0) {
    return (
      <div>
        <button
          type='button'
          className='sps-pay-button'
          onClick={() => {
            if (!accepted) {
              onNeedTerms();
              return;
            }
            onCovered();
          }}
        >
          Continue
        </button>
        {error ? <p className='sps-pay-error'>{error}</p> : null}
      </div>
    );
  }

  if (clientSecret && options && stripePromise) {
    return (
      <Elements stripe={stripePromise} options={options}>
        <CardPayment amount={amount} payer={payer} accepted={accepted} onNeedTerms={onNeedTerms} onPaid={onPaid} />
      </Elements>
    );
  }

  return (
    <div>
      <button type='button' className='sps-pay-button' onClick={startPayment} disabled={starting}>
        {starting ? 'Starting payment…' : 'Continue to payment'}
      </button>
      {error ? <p className='sps-pay-error'>{error}</p> : null}
      <style jsx>{`
        .sps-pay-button {
          width: 100%;
          min-height: 52px;
          border: 0;
          border-radius: 999px;
          background: #e05020;
          color: #fff;
          font-family: inherit;
          font-size: 0.88rem;
          font-weight: 700;
          cursor: pointer;
        }
        .sps-pay-button:disabled {
          opacity: 0.7;
          cursor: wait;
        }
        .sps-pay-error,
        .sps-pay-note {
          margin: 12px 0 0;
          color: #ae3e18;
          font-size: 0.95rem;
        }
      `}</style>
    </div>
  );
}

function CardPayment({ amount, payer, accepted, onNeedTerms, onPaid }) {
  const stripe = useStripe();
  const elements = useElements();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    if (!accepted) {
      onNeedTerms();
      return;
    }
    if (!stripe || !elements) {
      setError('Payment system is not ready. Please try again.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      if (typeof elements.submit === 'function') {
        const { error: submitError } = await elements.submit();
        if (submitError) {
          setError(submitError.message || 'Check the card details and try again.');
          return;
        }
      }

      const result = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/sps`,
          payment_method_data: {
            billing_details: {
              email: payer.email.trim().toLowerCase(),
              name: `${payer.firstName} ${payer.lastName}`.trim(),
            },
          },
        },
        redirect: 'if_required',
      });

      if (result.error) {
        setError(result.error.message || 'Payment was not completed.');
        return;
      }

      const status = result.paymentIntent?.status;
      const complete = status === 'succeeded' || status === 'processing' || status === 'requires_capture';
      if (!result.paymentIntent || !complete) {
        setError(
          status === 'requires_action'
            ? 'Additional authentication is required to complete payment. Please try again.'
            : 'Payment was not completed. Please review your card details and try again.',
        );
        return;
      }

      onPaid(result.paymentIntent.id);
    } catch (err) {
      console.error('Unexpected payment error', err);
      setError('An unexpected error occurred. Please try again or contact support.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={submit} className='sps-card-form'>
      <PaymentElement />
      {error ? <p className='sps-pay-error'>{error}</p> : null}
      <button type='submit' className='sps-pay-button' disabled={!stripe || !elements || submitting}>
        {submitting ? 'Processing payment…' : `Pay $${amount.toLocaleString('en-US')}/ticket`}
      </button>
      <style jsx>{`
        .sps-card-form {
          display: grid;
          gap: 16px;
        }
        .sps-pay-button {
          width: 100%;
          min-height: 52px;
          border: 0;
          border-radius: 999px;
          background: #e05020;
          color: #fff;
          font-family: inherit;
          font-size: 0.88rem;
          font-weight: 700;
          cursor: pointer;
        }
        .sps-pay-button:disabled {
          opacity: 0.7;
        }
        .sps-pay-error {
          margin: 0;
          padding: 12px 14px;
          background: rgba(233, 106, 54, 0.12);
          color: #ae3e18;
        }
      `}</style>
    </form>
  );
}
