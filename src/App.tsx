import { useEffect, useState } from "react";
function Star({ className = "" }: { className?: string }) {
  return (
    <svg className={`star ${className}`} viewBox="0 0 80 80" aria-hidden="true">
      <path
        d="M40 0 44 30 63 17 50 36 80 40 50 44 63 63 44 50 40 80 36 50 17 63 30 44 0 40 30 36 17 17 36 30Z"
        fill="currentColor"
      />
    </svg>
  );
}
function Mirrorball() {
  return (
    <div className="mirrorball" aria-hidden="true">
      <div className="ball-thread" />
      <div className="ball" />
      <Star className="ball-star" />
    </div>
  );
}
export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [days, setDays] = useState<number | null>(null);
  useEffect(() => {
    const update = () => {
      const now = new Date();
      const date = new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Detroit",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(now);
      setDays(
        Math.max(
          0,
          Math.round(
            (Date.UTC(2027, 7, 7) - Date.parse(date + "T00:00:00Z")) / 86400000,
          ),
        ),
      );
    };
    update();
    const timer = setInterval(update, 60000);
    return () => clearInterval(timer);
  }, []);
  const closeMenu = () => setMenuOpen(false);
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <header className="site-header wrap">
        <a className="monogram" href="#" aria-label="Maggie and Gideon home">
          M<span>&</span>G
        </a>
        <button
          className="menu-toggle"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? "Close −" : "Menu +"}
        </button>
        <nav
          id="main-navigation"
          className={menuOpen ? "nav open" : "nav"}
          aria-label="Main navigation"
        >
          <a onClick={closeMenu} href="#celebration">
            The celebration
          </a>
          <a onClick={closeMenu} href="#our-story">
            Our story
          </a>
          <a onClick={closeMenu} href="#travel">
            Travel & details
          </a>
          <a onClick={closeMenu} className="rsvp-link" href="#rsvp">
            RSVP <span>↗</span>
          </a>
        </nav>
      </header>
      <main id="main">
        <section className="hero wrap" aria-labelledby="hero-title">
          <div className="hero-copy">
            <Mirrorball />
            <p className="eyebrow">Together since high school</p>
            <h1 id="hero-title">
              Maggie <span className="amp">&</span>
              <br />
              Gideon
              <Star className="name-star" />
            </h1>
            <p className="hero-tagline">A little romance. A lot of dancing.</p>
            <p className="date-line">
              August 7, 2027 <span aria-hidden="true">•</span> Pierson, Michigan
            </p>
            <a className="button primary" href="#celebration">
              Come celebrate <span aria-hidden="true">↗</span>
            </a>
          </div>
          <figure className="postcard">
            <img
              src="/images/garden-party.png"
              alt="An imagined garden reception with twinkling lights, a white tent, and a checkerboard dance floor"
              fetchPriority="high"
            />
            <div className="postmark" aria-hidden="true">
              <span>≋</span>
              <div className="stamp">
                <small>SAVE THE DATE</small>
                <b>08.07.27</b>
                <Star />
              </div>
            </div>
            <figcaption>
              Meet us under the lights. <span>With love, M & G</span>
            </figcaption>
          </figure>
        </section>
        <div className="checker" aria-hidden="true" />
        <section id="celebration" className="intro wrap section-space">
          <div className="record-art" aria-hidden="true">
            <div className="record">
              <div className="record-label">
                <span>MAGGIE & GIDEON</span>
                <Star />
                <b>
                  our kind
                  <br />
                  of love song
                </b>
                <small>SIDE A • 08.07.27</small>
              </div>
            </div>
            <span className="record-note">
              For the record,
              <br />
              we’re getting married.
            </span>
            <Star className="record-star" />
          </div>
          <div className="intro-copy">
            <p className="eyebrow">
              The celebration <span className="little-line" />
            </p>
            <h2>
              Good company.
              <br />
              Great music.
              <br />
              <em className="highlight">Love on repeat.</em>
            </h2>
            <p>
              Join us for a summer evening of love, dinner, and dancing under
              the stars. We can’t wait to celebrate with you.
            </p>
            <div className="intro-date">
              <span>Saturday, August 7, 2027</span>
              <a href="/maggie-and-gideon.ics" download>
                Add to calendar ↗
              </a>
            </div>
          </div>
        </section>
        <section className="evening" aria-labelledby="evening-heading">
          <div className="wrap">
            <div className="evening-title">
              <Star />
              <h2 id="evening-heading">An evening to remember</h2>
              <Star />
            </div>
            <div className="evening-grid">
              <article>
                <span className="number peach">01 /</span>
                <h3>The vows</h3>
                <p>Under the trees, surrounded by love.</p>
              </article>
              <article>
                <span className="number pink">02 /</span>
                <h3>The dinner</h3>
                <p>Raise a glass. Settle in. Enjoy a little summer magic.</p>
              </article>
              <article>
                <span className="number gold">03 /</span>
                <h3>The dancing</h3>
                <p>Meet us under the disco ball. Bring your best moves.</p>
              </article>
            </div>
            <p className="schedule-note">The full schedule is on its way.</p>
          </div>
        </section>
        <section id="our-story" className="story wrap section-space">
          <div className="story-heading">
            <p className="eyebrow">Our story</p>
            <h2>
              From high school
              <br />
              to <em>forever.</em>
            </h2>
            <p>
              What started in high school has brought us here: planning a
              wedding, a life together, and one very good party.
            </p>
          </div>
          <div className="story-timeline">
            <article>
              <span className="story-dot orange" />
              <p className="eyebrow">The beginning</p>
              <h3>High school sweethearts</h3>
              <p>We’ve been together since our junior year of high school.</p>
            </article>
            <article>
              <span className="story-dot rose" />
              <p className="eyebrow">August 8, 2026</p>
              <h3>A yes by the lake</h3>
              <p>We got engaged on the beach in Ludington, Michigan.</p>
            </article>
            <article>
              <span className="story-dot yellow" />
              <p className="eyebrow">August 7, 2027</p>
              <h3>The next chapter</h3>
              <p>One summer evening. A new chapter. A lifetime ahead.</p>
            </article>
          </div>
        </section>
        <div className="checker" aria-hidden="true" />
        <section id="travel" className="travel wrap section-space">
          <div>
            <p className="eyebrow">Make yourself at home</p>
            <h2>
              A little trip.
              <br />A <em>big celebration.</em>
            </h2>
            <div className="location-card">
              <Star />
              <p className="eyebrow">Pierson, Michigan</p>
              <h3>At the family property</h3>
              <p>
                An outdoor celebration at Maggie’s family property, surrounded
                by the people we love.
              </p>
              <a
                className="text-link"
                href="https://www.google.com/maps/search/?api=1&query=Pierson%2C%20Michigan"
                target="_blank"
                rel="noreferrer"
              >
                Explore the area <span>↗</span>
              </a>
            </div>
          </div>
          <div className="faq">
            <h3>A few good things to know</h3>
            <details>
              <summary>
                Where is the wedding?<span>+</span>
              </summary>
              <p>
                We’re celebrating at Maggie’s family property in Pierson,
                Michigan. The exact address and arrival instructions will be
                included with your invitation.
              </p>
            </details>
            <details>
              <summary>
                Will we be outside?<span>+</span>
              </summary>
              <p>
                Yes! We’re planning an outdoor ceremony and a tented reception,
                with dancing under the stars. Keep the lawn in mind when picking
                your shoes.
              </p>
            </details>
            <details>
              <summary>
                What time should I arrive?<span>+</span>
              </summary>
              <p>
                We’re still finalizing the evening’s schedule. Arrival and
                ceremony times will be shared here closer to the wedding.
              </p>
            </details>
            <details>
              <summary>
                Where should I stay?<span>+</span>
              </summary>
              <p>
                Travel and lodging details are coming soon. We’ll add
                information here as our plans come together.
              </p>
            </details>
            <details>
              <summary>
                When can I RSVP?<span>+</span>
              </summary>
              <p>
                RSVPs will open when invitations are sent. Your invitation will
                have everything you need to respond.
              </p>
            </details>
          </div>
        </section>
        <section id="rsvp" className="rsvp-section">
          <div className="wrap">
            <Star className="rsvp-star" />
            <p className="eyebrow">We saved you a dance</p>
            <h2>
              It wouldn’t be the same
              <br />
              <em>without you.</em>
            </h2>
            <p>
              Formal invitation to follow.
              <br />
              We’ll let you know when it’s time to RSVP.
            </p>
            <div className="status-pill">
              <span /> RSVPs opening soon
            </div>
            <a className="calendar-link" href="/maggie-and-gideon.ics" download>
              Save the date to your calendar ↗
            </a>
            <p className="countdown" aria-live="off">
              {days !== null
                ? days > 0
                  ? `${days} days until we celebrate`
                  : "Here’s to love, laughter, and a great night."
                : "August 7, 2027"}
            </p>
          </div>
        </section>
      </main>
      <footer className="wrap">
        <a className="monogram" href="#" aria-label="Back to top">
          M<span>&</span>G
        </a>
        <p>
          August 7, 2027 <span>•</span> Pierson, Michigan
        </p>
        <a href="#">See you on the dance floor ↑</a>
        <small>Reception imagery is illustrative.</small>
      </footer>
    </>
  );
}
