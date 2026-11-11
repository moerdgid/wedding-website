import { useEffect, useState } from "react";
import Wildflowers from "./wildflowers";
import { wedding } from "./content";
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
            <p className="eyebrow">{wedding.hero.eyebrow}</p>
            <h1 id="hero-title">
              {wedding.names.bride} <span className="amp">&</span>
              <br />
              {wedding.names.groom}
              <Star className="name-star" />
            </h1>
            <p className="hero-tagline">{wedding.hero.tagline}</p>
            <p className="date-line">
              {wedding.date} <span aria-hidden="true">•</span>{" "}
              {wedding.location}
            </p>
            <a className="button primary" href="#celebration">
              {wedding.hero.button} <span aria-hidden="true">↗</span>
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
                <b>{wedding.dateShort}</b>
                <Star />
              </div>
            </div>
            <Wildflowers className="postcard-flowers" />
            <figcaption>
              {wedding.hero.photoCaption}{" "}
              <span>{wedding.hero.photoSignature}</span>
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
              {wedding.celebration.eyebrow} <span className="little-line" />
            </p>
            <h2>
              {wedding.celebration.heading[0]}
              <br />
              {wedding.celebration.heading[1]}
              <br />
              <em className="highlight">{wedding.celebration.highlight}</em>
            </h2>
            <p>{wedding.celebration.description}</p>
            <div className="intro-date">
              <span>{`Saturday, ${wedding.date}`}</span>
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
              {wedding.celebration.schedule.map((event, index) => (
                <article key={event.title}>
                  <span
                    className={`number ${["peach", "pink", "gold"][index % 3]}`}
                  >
                    {String(index + 1).padStart(2, "0")} /
                  </span>
                  <h3>{event.title}</h3>
                  <p>{event.description}</p>
                </article>
              ))}
            </div>
            <p className="schedule-note">{wedding.celebration.scheduleNote}</p>
          </div>
        </section>
        <section id="our-story" className="story wrap section-space">
          <div className="story-heading">
            <p className="eyebrow">{wedding.story.eyebrow}</p>
            <h2>
              {wedding.story.heading}
              <br />
              <em>{wedding.story.highlight}</em>
            </h2>
            <p>{wedding.story.description}</p>
            <Wildflowers className="story-flowers" />
          </div>
          <div className="story-timeline">
            {wedding.story.timeline.map((event, index) => (
              <article key={event.title}>
                <span
                  className={`story-dot ${["orange", "rose", "yellow"][index % 3]}`}
                />
                <p className="eyebrow">{event.date}</p>
                <h3>{event.title}</h3>
                <p>{event.description}</p>
              </article>
            ))}
          </div>
        </section>
        <div className="checker" aria-hidden="true" />
        <section id="travel" className="travel wrap section-space">
          <div>
            <p className="eyebrow">{wedding.travel.eyebrow}</p>
            <h2>
              {wedding.travel.heading}
              <br />
              <em>{wedding.travel.highlight}</em>
            </h2>
            <div className="location-card">
              <Star />
              <p className="eyebrow">{wedding.location}</p>
              <h3>{wedding.travel.venue}</h3>
              <p>{wedding.travel.description}</p>
              <a
                className="text-link"
                href={wedding.travel.mapUrl}
                target="_blank"
                rel="noreferrer"
              >
                Explore the area <span>↗</span>
              </a>
            </div>
          </div>
          <div className="faq">
            <h3>A few good things to know</h3>
            {wedding.travel.faqs.map((faq) => (
              <details key={faq.question}>
                <summary>
                  {faq.question}
                  <span>+</span>
                </summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
        <section id="rsvp" className="rsvp-section">
          <Wildflowers className="rsvp-flowers rsvp-flowers-left" />
          <Wildflowers className="rsvp-flowers rsvp-flowers-right" />
          <div className="wrap">
            <Star className="rsvp-star" />
            <p className="eyebrow">{wedding.rsvp.eyebrow}</p>
            <h2>
              {wedding.rsvp.heading}
              <br />
              <em>{wedding.rsvp.highlight}</em>
            </h2>
            <p>
              {wedding.rsvp.description}
              <br />
              {wedding.rsvp.note}
            </p>
            <div className="status-pill">
              <span /> {wedding.rsvp.status}
            </div>
            <a className="calendar-link" href="/maggie-and-gideon.ics" download>
              Save the date to your calendar ↗
            </a>
            <p className="countdown" aria-live="off">
              {days !== null
                ? days > 0
                  ? `${days} days until we celebrate`
                  : "Here’s to love, laughter, and a great night."
                : wedding.date}
            </p>
          </div>
        </section>
      </main>
      <footer className="wrap">
        <a className="monogram" href="#" aria-label="Back to top">
          M<span>&</span>G
        </a>
        <p>
          {wedding.date} <span>•</span> {wedding.location}
        </p>
        <a href="#">{wedding.footer.message} ↑</a>
        <small>{wedding.footer.disclaimer}</small>
      </footer>
    </>
  );
}
