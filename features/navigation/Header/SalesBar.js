import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { useSelector } from 'react-redux';
import { API } from 'aws-amplify';
import { CheckIcon, ClipboardDocumentIcon } from '@heroicons/react/24/outline';
import { createSalesbarClick } from '../../../src/graphql/mutations';
import { trackAbPromoClick } from '../../../libs/analytics';

const Lottie = dynamic(() => import('lottie-react'), { ssr: false });

const COUPON_CODE = 'psholidaysavings2026';
const SNOW_COPY_COUNT = 2;
const SNOW_FRAME_START = 49;
const SNOW_FRAME_SPAN = 45;
const SNOW_SCALE = 40;

const FallingSnowflake = ({ animationData, speed, frame }) => {
  const lottieRef = useRef(null);
  const [data] = useState(() => {
    const clone = JSON.parse(JSON.stringify(animationData));
    clone.assets?.forEach((asset) => {
      asset.layers?.forEach((layer) => {
        const scale = layer.ks?.s;
        if (scale && Array.isArray(scale.k)) {
          scale.k = [SNOW_SCALE, SNOW_SCALE, 100];
        }
      });
    });
    return clone;
  });

  return (
    <Lottie
      lottieRef={lottieRef}
      animationData={data}
      loop
      autoplay={false}
      renderer='canvas'
      className='h-full w-full'
      onDOMLoaded={() => {
        const animation = lottieRef.current;
        if (!animation) return;
        animation.setSpeed(speed);
        animation.goToAndPlay(frame, true);
      }}
    />
  );
};

const FallingSnow = ({ animationData }) => {
  const [copies] = useState(() =>
    Array.from({ length: SNOW_COPY_COUNT }, () => ({
      speed: 0.65 + Math.random() * 0.7,
      frame: SNOW_FRAME_START + Math.floor(Math.random() * SNOW_FRAME_SPAN),
      shift: Math.round((Math.random() - 0.5) * 24),
    }))
  );

  return (
    <div
      aria-hidden='true'
      className='pointer-events-none absolute right-[calc(100%-7rem)] top-1/2 z-0 flex -translate-y-1/2 lg:right-full'
      style={{
        WebkitMaskImage:
          'linear-gradient(to right, #000 0%, #000 82%, transparent 100%)',
        maskImage:
          'linear-gradient(to right, #000 0%, #000 82%, transparent 100%)',
      }}
    >
      {copies.map((copy, index) => (
        <div
          key={index}
          className='h-[200px] w-[800px] sm:h-[230px] sm:w-[920px] lg:h-[260px] lg:w-[1040px] [&:not(:first-child)]:-ml-64'
          style={{ marginTop: copy.shift }}
        >
          <FallingSnowflake
            animationData={animationData}
            speed={copy.speed}
            frame={copy.frame}
          />
        </div>
      ))}
    </div>
  );
};

const SalesBar = () => {
  const router = useRouter();
  const { location } = useSelector((state) => state.auth);
  const [snowflakes, setSnowflakes] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch('/snowflakes.json')
      .then((response) => response.json())
      .then((data) => {
        if (!cancelled) setSnowflakes(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!copied) return undefined;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const writeCouponToClipboard = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(COUPON_CODE);
        return true;
      }
    } catch {
      // Fall through to the selection-based copy path.
    }

    try {
      const input = document.createElement('textarea');
      input.value = COUPON_CODE;
      input.setAttribute('readonly', '');
      input.style.position = 'fixed';
      input.style.top = '0';
      input.style.left = '0';
      input.style.opacity = '0';
      document.body.appendChild(input);
      input.focus();
      input.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(input);
      return ok;
    } catch {
      return false;
    }
  };

  const copyCoupon = async () => {
    const didCopy = await writeCouponToClipboard();
    if (didCopy) setCopied(true);

    trackAbPromoClick({
      pagePath: router.asPath,
      source: 'holiday_savings_sales_bar',
      metadata: {
        promo: 'holiday_savings_2026',
        action: 'copy_coupon',
        code: COUPON_CODE,
        copied: didCopy,
      },
    });

    API.graphql({
      query: createSalesbarClick,
      variables: {
        input: {
          country: location?.country || null,
          ipAddress: location?.ip || null,
          link: `coupon:${COUPON_CODE}`,
          page: router.asPath,
        },
      },
    }).catch(() => {});
  };

  return (
    <div className='relative overflow-hidden border-b-2 border-clemson bg-[#10141c]'>
      <div className='relative mx-auto flex min-h-[64px] w-full items-center justify-center px-4 py-2.5 md:px-8 md:py-3'>
        <div className='relative z-10 flex w-full max-w-full flex-col items-center gap-3 lg:w-fit lg:flex-row lg:gap-[5.6rem]'>
          {snowflakes ? <FallingSnow animationData={snowflakes} /> : null}
          <div className='w-full max-w-[20rem] shrink-0 text-center lg:w-auto lg:max-w-none lg:text-left'>
            <div className='text-xl font-bold !leading-none text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.9)] md:text-2xl'>
              Holiday Savings Deal Live!
            </div>
            <div className='mt-1 text-sm !leading-none text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.9)] md:text-base'>
              <span className='font-semibold text-clemson [text-shadow:0_1px_2px_rgba(0,0,0,0.9)]'>
                25% off
              </span>{' '}
              Site-wide (excluding CMPM program)
            </div>
          </div>

          <div className='flex shrink-0 flex-col items-center gap-1.5 sm:flex-row sm:gap-3'>
            <div className='flex items-center gap-1.5 text-xs font-medium !leading-none text-white sm:text-sm'>
              <span className='font-semibold'>{COUPON_CODE}</span>
              <span className='text-white/40'>|</span>
            </div>
            <button
              type='button'
              onClick={copyCoupon}
              aria-label={copied ? 'Coupon code copied' : 'Copy coupon code'}
              className='inline-flex items-center gap-1 rounded-md bg-transparent px-0 py-0 text-sm font-bold text-clemson shadow-none transition hover:text-white sm:gap-1.5 sm:bg-clemson sm:px-3 sm:py-2 sm:text-white sm:shadow-sm sm:hover:bg-clemson-dark md:px-4 md:text-base'
            >
              {copied ? (
                <CheckIcon className='h-4 w-4 sm:h-5 sm:w-5' aria-hidden='true' />
              ) : (
                <ClipboardDocumentIcon
                  className='h-4 w-4 sm:h-5 sm:w-5'
                  aria-hidden='true'
                />
              )}
              {copied ? 'Copied' : 'Copy code'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SalesBar;
