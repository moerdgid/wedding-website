import { useEffect, useState } from "react";
import PhotoGallery from "./PhotoGallery";
import RSVPForm from "./RSVPForm";
import Storybook from "./Storybook";

const wedding = {
  names: { bride: "Maggie", groom: "Gideon" },
  date: "August 7, 2027",
  dateShort: "08.07.27",
  location: "Pierson, Michigan",
  hero: {
    eyebrow: " ",
    tagline: "The best is yet to come.",
    button: "Come celebrate",
    photoCaption: "A night to remember.",
    photoSignature: "With love, M & G",
  },
  celebration: {
    eyebrow: "The celebration",
    heading: [],
    highlight: "You're invited!",
    description:
      "Kindly join us for an evening full of love, music, and dancing. We can't wait to celebrate with you!",
    schedule: [
      {
        title: "The vows",
        description: "An outdoor ceremony beneath the willow tree.",
      },
      {
        title: "The gathering",
        description: "Fresh pizza, drinks, and time together.",
      },
      {
        title: "The dancing",
        description: "Music, dancing, and a summer night under the lights.",
      },
    ],
  },
  story: {
    eyebrow: "Our story",
    heading: "How we got here",
    description:
      "A few favorite chapters from our story, collected along the way.",
    timeline: [
      {
        date: "November 19, 2019",
        title: "High school sweethearts",
        description: "It all started during our junior year of high school.",
        photo: "/images/scrapbook/firstdating.webp",
        objectPosition: "center 60%",
      },
      {
        date: "Fall, 2020",
        title: "One last note",
        description: "One final marching band season together.",
        photo: "/images/scrapbook/marchingband.webp",
        objectPosition: "center 40%",
      },
      {
        date: "Spring, 2021",
        title: "Onto the next chapter",
        description:
          "We graduated from Rockford, ready for the next big steps.",
        photo: "/images/scrapbook/hsgrad.webp",
        objectPosition: "center 25%",
      },
      {
        date: "Fall, 2023",
        title: "Classmates again",
        description: "Different paths brought us both to Grand Valley.",
        photo: "/images/scrapbook/gvsutogether.webp",
        objectPosition: "center 30%",
      },
      {
        date: "Spring, 2025",
        title: "B.S. Psychology",
        description:
          "Maggie earned her degree in Psychology from Grand Valley.",
        photo: "/images/scrapbook/maggiegrad.webp",
        objectPosition: "center 20%",
      },
      {
        date: "Spring, 2026",
        title: "B.S. Computer Science",
        description:
          "Gideon earned his degree in Computer Science from Grand Valley.",
        photo: "/images/scrapbook/gidgrad.webp",
        objectPosition: "center 30%",
      },
      {
        date: "July, 2026",
        title: "A place of our own",
        description:
          "We moved into our first apartment together in downtown Grand Rapids.",
        photo: "/images/apartment.webp",
        objectPosition: "center 60%",
      },
      {
        date: "August 8, 2026",
        title: "A yes on the beach",
        description: "A trip to Lake Michigan turned into forever.",
        photo: "/images/engagement/proposal6.webp",
        objectPosition: "center 75%",
      },
      {
        date: "Winter, 2026",
        title: "M.S. Occupational Therapy",
        description:
          "Maggie earned her Master's of Occupational Science and Therapy from Grand Valley.",
        photo: "/images/maggieMSOT.webp",
        objectPosition: "center 37%",
      },
      {
        date: "August 7, 2027",
        title: "The wedding",
        description: "And now, we get to celebrate the next chapter with you.",
        photo: "/images/fav15.webp",
        objectPosition: "center 0%",
      },
    ],
  },
  travel: {
    eyebrow: "PLAN YOUR VISIT",
    heading: "Make yourself",
    highlight: "at home",
    venue: "at Redinger Farms",
    description:
      "An outdoor celebration at Maggie’s family property, surrounded by the people we love.",
    mapUrl:
      "https://www.google.com/maps/search/?api=1&query=Pierson%2C%20Michigan",
    faqs: [
      {
        question: "Where is the wedding?",
        answer:
          "We’re celebrating at Maggie’s family property in Pierson, Michigan. The exact address and arrival instructions will be included with your invitation.",
      },
      {
        question: "Will we be outside?",
        answer:
          "Yes! We’re planning an outdoor ceremony and a tented reception, with dancing under the stars. Since we’ll be celebrating on the grass, we recommend choosing shoes that are comfortable for walking on the lawn.",
      },
      {
        question: "What time should I arrive?",
        answer:
          "We’re still finalizing the evening’s schedule. Arrival and ceremony times will be shared closer to the wedding.",
      },
      {
        question: "Where could I stay?",
        answer:
          "Guests are welcome to bring a tent and camp on the property overnight! If camping isn't your style, there are lodging options in the surrounding area.",
      },
      {
        question: "When can I RSVP?",
        answer:
          "RSVPs will open when invitations are sent. Your invitation will have everything you need to respond.",
      },
      {
        question: "Are children invited?",
        answer:
          "We're planning an adults-only wedding and kindly ask that you make arrangements for the little ones. We appreciate your understanding!",
      },
    ],
  },
  rsvp: {
    eyebrow: "We'll save you a dance",
    heading: "See you in August!",
    comingSoon: {
      description: "Formal invitation to follow.",
      note: "We’ll let you know when it’s time to RSVP.",
    },
    open: {
      description: "The invitation is yours.",
      note: "Find your name below to let us know you're coming.",
    },
    closed: {
      description: "The responses are in.",
      note: "We can't wait to celebrate with you.",
    },
  },
  footer: {
    message: "See you on the dance floor",
    disclaimer: "",
  },
};

export type RSVPStatus = "coming_soon" | "open" | "closed";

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
      <img src="/images/disco-ball.webp" alt="" className="disco-ball-image" />
      <Star className="ball-star" />
    </div>
  );
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [postcardFlipped, setPostcardFlipped] = useState(false);
  const [days, setDays] = useState<number | null>(null);
  const [rsvpStatus, setRsvpStatus] = useState<RSVPStatus>("coming_soon");

  useEffect(() => {
    let active = true;

    fetch("/api/rsvp/status", { cache: "no-store" })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Unable to load RSVP status");
        }
        return response.json();
      })
      .then((data: { status?: string }) => {
        if (
          active &&
          (data.status === "open" ||
            data.status === "closed" ||
            data.status === "coming_soon")
        ) {
          setRsvpStatus(data.status);
        }
      })
      .catch(() => {
        if (active) setRsvpStatus("coming_soon");
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>(".reveal-on-scroll");
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      items.forEach((item) => item.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -25px 0px" },
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  const rsvpCopy =
    rsvpStatus === "open"
      ? wedding.rsvp.open
      : rsvpStatus === "closed"
        ? wedding.rsvp.closed
        : wedding.rsvp.comingSoon;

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

        <div className="mobile-header-actions">
          <a className="mobile-rsvp-link" href="#rsvp" onClick={closeMenu}>
            RSVP <span aria-hidden="true">↗</span>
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
        </div>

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
          <a onClick={closeMenu} href="#gallery">
            Photos
          </a>
          <a onClick={closeMenu} href="#travel">
            Travel & details
          </a>
          <a onClick={closeMenu} href="#registry">
            Registry
          </a>
          <a onClick={closeMenu} className="rsvp-link" href="#rsvp">
            RSVP <span>↗</span>
          </a>
        </nav>
      </header>

      <main id="main">
        <section
          className="hero wrap reveal-on-scroll"
          aria-labelledby="hero-title"
        >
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

          <figure className={`postcard${postcardFlipped ? " is-flipped" : ""}`}>
            <button
              type="button"
              className="postcard-flip-button"
              onClick={() => setPostcardFlipped((flipped) => !flipped)}
              aria-label={
                postcardFlipped
                  ? "Show our engagement photo"
                  : "Flip postcard to see our Save the Date"
              }
              aria-pressed={postcardFlipped}
              title={
                postcardFlipped
                  ? "Flip back to photo"
                  : "Flip to see our Save the Date"
              }
            >
              <span className="postcard-flip-inner">
                <span className="postcard-face postcard-front">
                  <img
                    src="/images/fav1.webp"
                    alt="Maggie and Gideon shortly after their engagement"
                    fetchPriority="high"
                  />
                </span>
                <span className="postcard-face postcard-back">
                  <img
                    src="/images/save-the-date-back.webp"
                    alt="Save our date: Saturday, August 7, 2027 at Redinger Farms in Pierson, Michigan. Formal invitation to follow."
                  />
                </span>
              </span>
            </button>

            <figcaption className="postcard-caption">
              <span className="postcard-caption-copy">
                {wedding.hero.photoCaption}
              </span>
              <span className="postcard-caption-signature">
                {wedding.hero.photoSignature}
              </span>
            </figcaption>

            <div className="postmark" aria-hidden="true">
              <span>≋</span>
              <div className="stamp">
                <small>SAVE THE DATE</small>
                <b>{wedding.dateShort}</b>
                <Star />
              </div>
            </div>

            <img
              className="postcard-flowers pressed-wildflowers"
              src="/images/pressed-wildflowers.webp"
              alt=""
              aria-hidden="true"
            />
          </figure>
        </section>

        <div className="checker" aria-hidden="true" />

        <section
          id="celebration"
          className="intro wrap section-space reveal-on-scroll"
        >
          <a
            className="record-art record-playlist-link"
            href="https://open.spotify.com/playlist/4QZaTBvMGhKPL7mBlbZXHr?si=WkKw8HiiS7-ap-Jw8ptnTw"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Listen to Maggie and Gideon's favorite songs on Spotify"
            title="Listen to our favorite songs"
          >
            <div className="record">
              <div className="record-label">
                <span>EST. 2019</span>
                <Star />
                <b>Maggie &amp; Gideon</b>
                <small>SIDE A • 08.07.27</small>
              </div>
            </div>
            <span className="record-note">Our favorite tunes...</span>
            <span className="record-discovery" aria-hidden="true">
              <span className="record-desktop-label">Give it a spin</span>
              <span className="record-mobile-label">
                Listen on Spotify
              </span>{" "}
              <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M3 13 13 3M5 3h8v8"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <Star className="record-star" />
          </a>

          <div className="intro-copy">
            <p className="eyebrow">
              {wedding.celebration.eyebrow} <span className="little-line" />
            </p>

            <h2>
              <em className="highlight">{wedding.celebration.highlight}</em>
            </h2>

            <p>{wedding.celebration.description}</p>

            <div className="celebration-countdown" aria-live="off">
              <span className="celebration-countdown-number">
                {days === null ? "· · ·" : days}
              </span>
              <span className="celebration-countdown-label">
                {days === 0 ? "Today is the day" : "days until we celebrate"}
              </span>
            </div>

            <div className="intro-date">
              <span>{`Saturday, ${wedding.date}`}</span>
              <a href="/maggie-and-gideon.ics" download>
                Add to calendar ↗
              </a>
            </div>
          </div>
        </section>

        <section className="evening" aria-labelledby="evening-heading">
          <span className="evening-corner-flower" aria-hidden="true">
            <img src="/images/pressed-wildflowers.webp" alt="" />
          </span>
          <div className="wrap">
            <div className="evening-title">
              <Star />
              <h2 id="evening-heading">An evening to remember</h2>
              <Star />
            </div>

            <div className="evening-grid reveal-on-scroll">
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
          </div>
        </section>

        <Storybook events={wedding.story.timeline} />

        <PhotoGallery />

        <div className="checker" aria-hidden="true" />

        <section
          id="travel"
          className="travel wrap section-space reveal-on-scroll"
        >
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
            <h3>The finer details</h3>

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

        <section
          id="registry"
          className="registry-section reveal-on-scroll"
          aria-labelledby="registry-heading"
        >
          <p className="eyebrow">A little note on gifts</p>
          <h2 id="registry-heading">
            Your presence is <em>our present.</em>
          </h2>
          <p>
            Celebrating with you is what matters most to us. For those who have
            asked, we’ve put together a registry.
          </p>
          <a
            className="registry-link"
            href="https://www.myregistry.com/wedding-registry/gideon-moerdyk-and-maggie-redinger-grand-rapids-michigan/5799891"
            target="_blank"
            rel="noopener noreferrer"
          >
            View our registry <span aria-hidden="true">↗</span>
          </a>
        </section>

        <section id="rsvp" className="rsvp-section">
          <div className="rsvp-frame" aria-hidden="true" />
          <img
            className="rsvp-flowers rsvp-flowers-left pressed-wildflowers"
            src="/images/pressed-wildflowers.webp"
            alt=""
            aria-hidden="true"
          />
          <img
            className="rsvp-flowers rsvp-flowers-right pressed-wildflowers"
            src="/images/pressed-wildflowers-blue.webp"
            alt=""
            aria-hidden="true"
          />

          <div className="wrap">
            <div className="rsvp-heading">
              <img
                className="rsvp-heading-flower rsvp-heading-flower-left"
                src="/images/pressed-wildflowers.webp"
                alt=""
              />
              <img
                className="rsvp-heading-flower rsvp-heading-flower-right"
                src="/images/pressed-wildflowers-blue.webp"
                alt=""
              />
              <div className="rsvp-heading-ornament" aria-hidden="true">
                <Star className="rsvp-star" />
              </div>
              <p className="eyebrow">{wedding.rsvp.eyebrow}</p>
              <h2>{wedding.rsvp.heading}</h2>
              <p className="rsvp-intro">
                {rsvpCopy.description}
                <br />
                {rsvpCopy.note}
              </p>
            </div>

            <RSVPForm status={rsvpStatus} />

            <div className="rsvp-footer">
              <a
                className="calendar-link"
                href="/maggie-and-gideon.ics"
                download
              >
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
