import InterestForm from '../components/sps/InterestForm';
import RegisterWizard from '../components/sps/RegisterWizard';
import Meta from '../components/shared/Meta';
import { generateMetadata } from '../libs/seo/generateMetadata';
import { buildBreadcrumbJsonLd } from '../libs/seo/organizationJsonLd';

const PAGE_PATH = '/sps';
const PAGE_TITLE = 'Southeastern Packaging Summit | Packaging School';
const PAGE_DESCRIPTION =
  'Bring your packaging. Build something better. April 19–20, 2027 at the Madren Conference Center at Clemson University.';

const metadata = generateMetadata({
  pageType: 'STATIC',
  pathname: PAGE_PATH,
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
});

const eventJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Event',
  name: 'Southeastern Packaging Summit',
  description: PAGE_DESCRIPTION,
  startDate: '2027-04-19',
  endDate: '2027-04-20',
  eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
  eventStatus: 'https://schema.org/EventScheduled',
  url: 'https://packagingschool.com/sps',
  location: {
    '@type': 'Place',
    name: 'Madren Conference Center at Clemson University',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '230 Madren Center Drive',
      addressLocality: 'Clemson',
      addressRegion: 'SC',
      postalCode: '29634',
      addressCountry: 'US',
    },
  },
  organizer: {
    '@type': 'Organization',
    name: 'Packaging School',
    url: 'https://packagingschool.com',
  },
  offers: {
    '@type': 'Offer',
    price: '799',
    priceCurrency: 'USD',
    url: 'https://packagingschool.com/sps',
    availability: 'https://schema.org/InStock',
  },
};

const stats = [
  ['12 workshop topics', 'Choose the challenges that matter to you'],
  ['3 connected lenses', 'Materials · Process · Technology'],
  ['A packaging campus', 'Facility tours and specialized expertise'],
  ['Relevant connections', 'Brands · Providers · Co-manufacturers'],
];

export default function SoutheasternPackagingSummit() {
  return (
    <div className='sps-home'>
      <Meta
        title={metadata.title}
        description={metadata.description}
        url={PAGE_PATH}
        keywords='Southeastern Packaging Summit, packaging conference, Clemson University, packaging workshops'
        structuredData={[
          eventJsonLd,
          buildBreadcrumbJsonLd(
            [{ name: 'Southeastern Packaging Summit', path: PAGE_PATH }],
            'https://packagingschool.com',
          ),
        ]}
      />

      <section className='hero'>
        <div className='wrap hero-grid'>
          <div>
            <p className='eyebrow'>A working summit for packaging</p>
            <h1>
              Bring your
              <br />
              packaging.
              <span>
                Build something
                <br />
                better.
              </span>
            </h1>
            <p className='lead'>
              Work on your packaging with the people who can improve it. Explore materials, process, and
              technology through hands-on workshops in Clemson’s packaging ecosystem.
            </p>
            <div className='actions'>
              <a className='btn primary' href='#register'>
                Register · $799
              </a>
              <a className='btn outline' href='#interest'>
                Stay informed
              </a>
            </div>
            <div className='meta-inline'>
              <span>
                <CalendarIcon />
                April 19–20, 2027
              </span>
              <span>
                <PinIcon />
                Clemson, South Carolina
              </span>
            </div>
          </div>
          <div className='hero-image'>
            <img
              src='/images/sps/hurley.webp'
              alt='A packaging professional holding a yellow printed part beside a MakerBot Replicator'
              width='1920'
              height='1080'
            />
            <div className='hero-note'>
              <strong>
                A real package.
                <br />
                A focused conversation.
                <br />A useful next step.
              </strong>
              <span>Your challenge is where the work begins.</span>
            </div>
            <p className='hero-caption'>Packaging design and prototyping</p>
          </div>
        </div>
      </section>

      <div className='wrap'>
        <div className='hero-foot'>
          {stats.map(([title, body]) => (
            <div key={title}>
              <strong>{title}</strong>
              <span>{body}</span>
            </div>
          ))}
        </div>
      </div>

      <section className='section'>
        <div className='wrap'>
          <p className='eyebrow'>Make the trip matter</p>
          <h2>
            Better packaging starts
            <br />
            with the right people.
          </h2>
          <div className='outcomes'>
            <article>
              <BoxIcon />
              <h3>
                Improve your
                <br />
                packaging system.
              </h3>
              <p>
                Bring a package, a performance issue, or an idea. Work through choices and tradeoffs with
                people who understand how packaging gets made and used.
              </p>
              <a href='#register'>Explore the working sessions</a>
            </article>
            <article>
              <PeopleIcon />
              <h3>
                Meet people
                <br />
                you can work with.
              </h3>
              <p>
                Connect through shared problems, samples, and workshop tables. Make your expertise and your
                needs part of the conversation.
              </p>
              <a href='#register'>Discover the connections</a>
            </article>
            <article>
              <PlantIcon />
              <h3>
                Expand your
                <br />
                packaging supply base.
              </h3>
              <p>
                Explore new materials, converting capabilities, equipment, and production partners. Leave
                knowing which conversations to continue.
              </p>
              <a href='#register'>Find the capabilities you need</a>
            </article>
          </div>
        </div>
      </section>

      <section className='workshop'>
        <div className='wrap'>
          <div className='band-head'>
            <div>
              <p className='eyebrow'>The workshop experience</p>
              <h2>
                One package.
                <br />
                Three ways to improve it.
              </h2>
            </div>
            <p className='lead'>
              Every packaging choice affects the rest of the system. Our workshops connect the material, the
              process, and the technology.
            </p>
          </div>
          <div className='lenses'>
            <article>
              <span>What it’s made from</span>
              <h3>Materials.</h3>
              <p>Explore the structures, substrates, and formats that fit your product’s requirements.</p>
            </article>
            <article>
              <span>How it gets made &amp; used</span>
              <h3>Process.</h3>
              <p>Connect package decisions to converting, filling, packing, distribution, and use.</p>
            </article>
            <article>
              <span>What makes it possible</span>
              <h3>Technology.</h3>
              <p>Identify the design tools, testing methods, and equipment that can move an idea forward.</p>
            </article>
          </div>
          <div className='band-note'>
            <LabIcon />
            <p>
              A dozen topics. Four workshop rounds. Choose two morning and two afternoon sessions that fit the
              packaging you want to improve.
            </p>
          </div>
        </div>
      </section>

      <section id='register' className='register'>
        <div className='wrap register-grid'>
          <div>
            <p className='eyebrow'>Registration</p>
            <h2>Save your seat.</h2>
            <p className='lead'>
              $799 covers one person for April 19–20, 2027 at the Madren Conference Center. A confirmation
              email follows payment, and your dashboard stays on the summit site.
            </p>
          </div>
          <RegisterWizard />
        </div>
      </section>

      <section className='band dark-row'>
        <div className='wrap split'>
          <figure className='campus-photo'>
            <img
              src='/images/sps/clemson.jpg'
              alt='Tillman Hall and the Clemson paw on Bowman Field'
              width='660'
              height='464'
            />
            <figcaption>Clemson University</figcaption>
          </figure>
          <div>
            <p className='eyebrow'>The Clemson advantage</p>
            <h2>
              Step into the
              <br />
              packaging ecosystem.
            </h2>
            <p className='lead'>
              Connect the conversations at the summit with the facilities, research, and technical capabilities
              on campus. See where packaging is designed, printed, evaluated, and improved.
            </p>
            <ul className='checks'>
              <li>Explore packaging facilities during April 19 tours.</li>
              <li>Understand how design, materials, and testing connect.</li>
              <li>Discover capabilities that could support your next project.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className='band'>
        <div className='wrap split reverse'>
          <figure className='connection-photo'>
            <img
              src='/images/sps/workshop.webp'
              alt='Three professionals collaborating around a table at the Automotive Packaging Summit'
              width='656'
              height='450'
            />
            <figcaption>From our Automotive Packaging Summit</figcaption>
          </figure>
          <div>
            <p className='eyebrow'>Connections with a purpose</p>
            <h2>
              Start with
              <br />
              “Here’s my package.”
            </h2>
            <p className='lead'>
              A shared challenge gives you a reason to talk. Meet engineers, brands, suppliers, and
              co-manufacturers while working through the choices in front of you.
            </p>
            <div className='prompts'>
              <p>“Who can help us produce this differently?”</p>
              <p>“What would we need to test before changing it?”</p>
              <p>“Is there a regional partner we haven’t considered?”</p>
            </div>
          </div>
        </div>
      </section>

      <section className='band dark-row'>
        <div className='wrap'>
          <p className='eyebrow'>Build a useful day</p>
          <h2>
            Bring a challenge.
            <br />
            Leave with a direction.
          </h2>
          <div className='journey'>
            <article>
              <span>Before you arrive</span>
              <h3>Choose your focus.</h3>
              <p>Define the package, the problem, and the improvement you want to explore.</p>
            </article>
            <article>
              <span>At the workshop</span>
              <h3>Work through options.</h3>
              <p>Discuss real samples, constraints, and the tradeoffs behind a change.</p>
            </article>
            <article>
              <span>Across the campus</span>
              <h3>Find the capability.</h3>
              <p>Connect your ideas with relevant expertise, suppliers, and testing resources.</p>
            </article>
            <article>
              <span>Back at work</span>
              <h3>Know the next step.</h3>
              <p>Bring back potential partners, questions to resolve, and an improvement concept to evaluate.</p>
            </article>
          </div>
        </div>
      </section>

      <section id='interest' className='wide-cta'>
        <div className='wrap cta-grid'>
          <div>
            <p className='eyebrow light'>April 19–20 · Clemson, SC</p>
            <h2>Your packaging challenge belongs here.</h2>
            <p className='lead'>
              Bring the package you want to improve. Find the expertise, capabilities, and next steps to move
              it forward.
            </p>
          </div>
          <InterestForm />
        </div>
      </section>

      <style jsx>{`
        .sps-home {
          background: linear-gradient(165deg, #071e36 0%, #0d3f6e 55%, #103050 100%);
          color: #f7f4ef;
          font-size: 16px;
          line-height: 1.55;
        }
        .wrap {
          width: min(1380px, calc(100% - 40px));
          margin: 0 auto;
        }
        .eyebrow {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 0 0 22px;
          color: #f0b27a;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.18em;
          text-transform: uppercase;
        }
        .eyebrow::before {
          content: '';
          width: 22px;
          height: 2px;
          background: #e05020;
          flex: none;
        }
        h1,
        h2,
        h3 {
          margin: 0;
          font-weight: 650;
          letter-spacing: -0.03em;
          line-height: 0.98;
        }
        h1 {
          font-size: clamp(40px, 6vw, 68px);
          max-width: 640px;
        }
        h1 span {
          display: block;
          color: #f0b27a;
        }
        h2 {
          font-size: clamp(34px, 4vw, 52px);
          max-width: 16ch;
        }
        h3 {
          margin-top: 8px;
          font-size: 28px;
          line-height: 1.15;
        }
        .lead {
          margin: 22px 0 0;
          max-width: 520px;
          color: rgba(247, 244, 239, 0.72);
          font-size: 17px;
          line-height: 1.55;
        }
        .actions {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 28px;
        }
        .btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-height: 48px;
          padding: 0 22px;
          border-radius: 999px;
          font-weight: 700;
          font-size: 16px;
          text-decoration: none;
        }
        .primary {
          background: #e05020;
          color: #fff;
        }
        .outline {
          border: 1px solid rgba(247, 244, 239, 0.35);
          color: #f7f4ef;
        }
        .meta-inline {
          display: flex;
          flex-wrap: wrap;
          gap: 18px;
          margin-top: 26px;
          color: rgba(247, 244, 239, 0.78);
          font-size: 16px;
        }
        .meta-inline span {
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }
        .hero-grid {
          display: grid;
          gap: 36px;
          align-items: center;
          padding: 48px 0 36px;
        }
        .hero-image {
          position: relative;
          height: 420px;
          margin-left: 12px;
        }
        .hero-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: 22% center;
          display: block;
        }
        .hero-image::after {
          content: '';
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          height: 40%;
          background: linear-gradient(transparent, rgba(0, 0, 0, 0.5));
          pointer-events: none;
        }
        .hero-note {
          position: absolute;
          left: -14px;
          bottom: 48px;
          z-index: 2;
          max-width: 240px;
          padding: 18px 20px;
          background: rgba(255, 255, 255, 0.96);
          color: #071e36;
          border-left: 4px solid #e05020;
          box-shadow: 0 18px 40px rgba(0, 0, 0, 0.22);
        }
        .hero-note strong {
          display: block;
          font-size: 1.15rem;
          line-height: 1.3;
          letter-spacing: -0.02em;
        }
        .hero-note span {
          display: block;
          margin-top: 7px;
          color: #3d4d63;
          font-size: 0.8rem;
        }
        .hero-caption {
          position: absolute;
          left: 18px;
          right: 18px;
          bottom: 16px;
          z-index: 2;
          margin: 0;
          color: #fff;
          font-size: 0.72rem;
          text-shadow: 0 1px 4px #000;
        }
        .hero-foot {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 22px 20px;
          margin-bottom: 88px;
          padding: 24px 0;
          border-top: 1px solid rgba(255, 255, 255, 0.14);
          border-bottom: 1px solid rgba(255, 255, 255, 0.14);
        }
        .hero-foot strong {
          display: block;
          font-size: 1.25rem;
          line-height: 1.2;
          letter-spacing: -0.02em;
        }
        .hero-foot span {
          display: block;
          margin-top: 6px;
          color: rgba(247, 244, 239, 0.62);
          font-size: 0.85rem;
        }
        .section {
          padding: 72px 0;
          background: #041422;
        }
        .band {
          padding: 88px 0;
        }
        .band h2 {
          max-width: none;
        }
        .dark-row {
          background: #041422;
        }
        .workshop {
          padding: 88px 0;
          background: #f7f4ef;
          color: #071e36;
        }
        .workshop h2,
        .workshop h3 {
          max-width: none;
          color: #071e36;
        }
        .workshop .eyebrow {
          color: #e05020;
        }
        .workshop .lead,
        .workshop .lenses p {
          color: rgba(7, 30, 54, 0.72);
        }
        .workshop .lenses {
          border-color: rgba(7, 30, 54, 0.14);
        }
        .workshop .lenses article {
          border-bottom-color: rgba(7, 30, 54, 0.14);
        }
        .workshop .lenses span {
          color: #e05020;
        }
        .workshop .band-note {
          background: #071e36;
          border-color: #071e36;
        }
        .band-head {
          display: grid;
          gap: 18px;
        }
        .band-head .lead {
          margin-top: 0;
        }
        .lenses {
          display: grid;
          margin-top: 36px;
          border: 1px solid rgba(247, 244, 239, 0.18);
        }
        .lenses article {
          padding: 28px 24px;
          border-bottom: 1px solid rgba(247, 244, 239, 0.18);
        }
        .lenses article:last-child {
          border-bottom: 0;
        }
        .lenses span,
        .journey span {
          display: block;
          margin-bottom: 14px;
          color: #f0b27a;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.12em;
          text-transform: uppercase;
        }
        .lenses h3,
        .journey h3 {
          margin: 0 0 12px;
        }
        .lenses p,
        .journey p,
        .prompts p {
          margin: 0;
          color: rgba(247, 244, 239, 0.72);
        }
        .band-note {
          display: flex;
          align-items: center;
          gap: 20px;
          margin-top: 28px;
          padding: 22px 26px;
          border: 1px solid rgba(240, 178, 122, 0.45);
          background: rgba(240, 178, 122, 0.08);
        }
        .band-note svg {
          flex: none;
        }
        .band-note p {
          margin: 0;
          color: #f7f4ef;
          font-size: 1.125rem;
          line-height: 1.45;
        }
        .split {
          display: grid;
          gap: 36px;
          align-items: center;
        }
        .checks {
          list-style: none;
          margin: 28px 0 0;
          padding: 0;
        }
        .checks li {
          position: relative;
          margin: 0 0 12px;
          padding-left: 28px;
        }
        .checks li::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0.45em;
          width: 12px;
          height: 7px;
          border-left: 2px solid #f0b27a;
          border-bottom: 2px solid #f0b27a;
          transform: rotate(-45deg);
        }
        .connection-photo,
        .campus-photo {
          margin: 0;
          position: relative;
        }
        .connection-photo img,
        .campus-photo img {
          display: block;
          width: 100%;
          height: 420px;
          object-fit: cover;
        }
        .connection-photo figcaption,
        .campus-photo figcaption {
          position: absolute;
          left: 18px;
          right: 18px;
          bottom: 16px;
          margin: 0;
          color: #fff;
          font-size: 0.72rem;
          text-shadow: 0 1px 4px #000;
        }
        .campus-photo figcaption {
          right: auto;
          padding: 5px 10px;
          background: rgba(4, 20, 34, 0.78);
          text-shadow: none;
        }
        .prompts {
          margin-top: 28px;
          border-top: 1px solid rgba(247, 244, 239, 0.18);
        }
        .prompts p {
          padding: 16px 0;
          border-bottom: 1px solid rgba(247, 244, 239, 0.18);
          font-size: 18px;
        }
        .journey {
          display: grid;
          gap: 28px;
          margin-top: 40px;
        }
        .journey article {
          border-top: 2px solid #e05020;
          padding-top: 20px;
        }
        .outcomes {
          display: grid;
          gap: 36px;
          margin-top: 40px;
        }
        .outcomes p {
          margin: 12px 0 0;
          color: rgba(247, 244, 239, 0.72);
        }
        .outcomes a {
          display: inline-block;
          margin-top: 16px;
          color: #fff;
          font-weight: 700;
          text-underline-offset: 4px;
        }
        .register {
          padding: 88px 0;
          scroll-margin-top: 96px;
        }
        .register-grid {
          display: grid;
          gap: 28px;
        }
        .register .lead {
          max-width: 36rem;
        }
        .wide-cta {
          background: rgba(7, 24, 42, 0.45);
          border-top: 1px solid rgba(255, 255, 255, 0.12);
          padding: 72px 0;
          scroll-margin-top: 96px;
        }
        .wide-cta .lead {
          max-width: 36rem;
        }
        .wide-cta h2 {
          max-width: 14ch;
        }
        .cta-grid {
          display: grid;
          gap: 32px;
          align-items: start;
        }
        @media (min-width: 960px) {
          .wrap {
            width: min(1380px, calc(100% - 96px));
          }
          .hero-grid {
            grid-template-columns: 1.03fr 1fr;
            gap: 64px;
            padding: 68px 0 48px;
          }
          .hero-image {
            height: 560px;
            margin-left: 0;
          }
          .hero-image img {
            object-position: 42% center;
          }
          .hero-foot {
            grid-template-columns: repeat(4, 1fr);
            gap: 28px;
            padding: 26px 0;
          }
          .hero-foot div + div {
            border-left: 1px solid rgba(255, 255, 255, 0.14);
            padding-left: 28px;
          }
          .outcomes {
            grid-template-columns: repeat(3, 1fr);
            gap: 40px;
          }
          .band-head {
            grid-template-columns: 1.1fr 0.9fr;
            gap: 48px;
            align-items: end;
          }
          .lenses {
            grid-template-columns: repeat(3, 1fr);
          }
          .lenses article {
            border-bottom: 0;
            border-right: 1px solid rgba(247, 244, 239, 0.18);
          }
          .workshop .lenses article {
            border-right-color: rgba(7, 30, 54, 0.14);
          }
          .lenses article:last-child {
            border-right: 0;
          }
          .split {
            grid-template-columns: 1.02fr 1fr;
            gap: 64px;
          }
          .split.reverse .connection-photo {
            order: 2;
          }
          .journey {
            grid-template-columns: repeat(4, 1fr);
            gap: 28px;
          }
          .cta-grid {
            grid-template-columns: 0.9fr 1.1fr;
            gap: 56px;
            align-items: center;
          }
        }
      `}</style>
    </div>
  );
}

function CalendarIcon() {
  return (
    <svg viewBox='0 0 24 24' width='17' height='17' aria-hidden='true' fill='none' stroke='currentColor' strokeWidth='1.6'>
      <rect x='3' y='5' width='18' height='16' rx='1' />
      <path d='M7 3v4m10-4v4M3 10h18m-13 5h1m6 0h1' />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg viewBox='0 0 24 24' width='17' height='17' aria-hidden='true' fill='none' stroke='currentColor' strokeWidth='1.6'>
      <path d='M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z' />
      <circle cx='12' cy='10' r='2.5' />
    </svg>
  );
}

function LabIcon() {
  return (
    <svg viewBox='0 0 24 24' width='36' height='36' aria-hidden='true' fill='none' stroke='#f0b27a' strokeWidth='1.6'>
      <path d='M9 2.5h6M10 2.5v6.2L4.8 18.2A3.4 3.4 0 0 0 7.8 22h8.4a3.4 3.4 0 0 0 3-3.8L14 8.7V2.5' />
      <path d='M8 14.5h8' />
    </svg>
  );
}

function BoxIcon() {
  return (
    <svg viewBox='0 0 24 24' width='30' height='30' aria-hidden='true' fill='none' stroke='#f0b27a' strokeWidth='1.6'>
      <path d='m12 3 9 5-9 5-9-5 9-5Z' />
      <path d='M3 8v9l9 5 9-5V8M12 13v9M7.5 5.5l9 5' />
    </svg>
  );
}

function PeopleIcon() {
  return (
    <svg viewBox='0 0 24 24' width='30' height='30' aria-hidden='true' fill='none' stroke='#f0b27a' strokeWidth='1.6'>
      <circle cx='9' cy='7' r='3' />
      <path d='M3 21v-3a6 6 0 0 1 12 0v3M16 4a3 3 0 0 1 0 6M18 14a5 5 0 0 1 3 5v2' />
    </svg>
  );
}

function PlantIcon() {
  return (
    <svg viewBox='0 0 24 24' width='30' height='30' aria-hidden='true' fill='none' stroke='#f0b27a' strokeWidth='1.6'>
      <path d='M3 21V10l6 3V8l6 4V3h4l2 18H3ZM7 17h1m4 0h1m4 0h1' />
    </svg>
  );
}
