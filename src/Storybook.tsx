import { useEffect, useRef, useState } from "react";
import "./storybook.css";

type StoryEvent = {
  date: string;
  title: string;
  description: string;
  photo?: string;
  objectPosition?: string;
};

export default function Storybook({ events }: { events: StoryEvent[] }) {
  const [page, setPage] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [ready, setReady] = useState(false);
  const [turning, setTurning] = useState<number | null>(null);
  const turningRef = useRef(false);
  const touchStart = useRef<number | null>(null);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReduceMotion(preference.matches);
    updatePreference();
    preference.addEventListener("change", updatePreference);
    return () => preference.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    // Avoid animating the initial stack while styles and images settle.
    const frame = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const goToPage = (direction: number) => {
    const mobileLayout = window.matchMedia("(max-width: 700px)").matches;
    if (turningRef.current && !mobileLayout) return;
    const next = Math.max(0, Math.min(events.length - 1, page + direction));
    if (next === page) return;
    const sheetIndex = direction > 0 ? page : next;
    turningRef.current = true;
    setTurning(sheetIndex);
    setPage(next);
    if (mobileLayout || reduceMotion) {
      // Mobile uses a separate page view, so no desktop sheet transition fires.
      turningRef.current = false;
      setTurning(null);
    }
  };
  const finishTurn = () => {
    turningRef.current = false;
    setTurning(null);
  };
  const current = page;
  const turn = (index: number) => index < page ? 1 : 0;
  const progress = events.length > 1 ? page / (events.length - 1) : 0;

  return (
    <section
      id="our-story"
      className={`storybook-section ${reduceMotion ? "storybook-reduced" : ""} ${ready ? "storybook-ready" : ""}`}
      aria-label="Our story scrapbook"
    >
      <div className="storybook-sticky">
        <div className="storybook-intro">
          <p className="eyebrow">OUR STORY · THE SCRAPBOOK</p>
          <h2>
            How we got <em>here.</em>
          </h2>
          <p>
            A few favorite chapters from our story, collected along the way.
          </p>
        </div>
        <div className="storybook-stage">
          <div
            className="storybook-book"
            aria-label="Our relationship milestones"
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight") { event.preventDefault(); goToPage(1); }
              if (event.key === "ArrowLeft") { event.preventDefault(); goToPage(-1); }
            }}
            onTouchStart={(event) => { touchStart.current = event.touches[0]?.clientX ?? null; }}
            onTouchEnd={(event) => {
              if (touchStart.current === null) return;
              const delta = (event.changedTouches[0]?.clientX ?? touchStart.current) - touchStart.current;
              if (Math.abs(delta) > 55) goToPage(delta < 0 ? 1 : -1);
              touchStart.current = null;
            }}
          >
            <div className="storybook-cover" aria-hidden="true" />
            <div className="storybook-binding" aria-hidden="true" />
            <span className="storybook-cover-stamp" aria-hidden="true">
              OUR LITTLE
              <br />
              LOVE STORY <b className="storybook-glimmer" />
            </span>
            <div className="storybook-left-page">
              <span className="storybook-imprint">
                M <span>&amp;</span> G
              </span>
              <p className="storybook-left-kicker">A LITTLE LOVE STORY</p>
              <h3>
                From then
                <br />
                <em>to forever.</em>
              </h3>
              <img
                src="/images/pressed-wildflowers-blue.webp"
                alt=""
                className="storybook-pressed"
              />
              <span className="storybook-left-decal" aria-hidden="true">
                <i className="storybook-glimmer" /> <span className="storybook-outline-heart">♡</span> <i className="storybook-glimmer" />
              </span>
              <span className="storybook-left-footer">
                EST. 2019 · MICHIGAN
              </span>
            </div>
            <div className="storybook-right-base" aria-hidden="true" />
            {events.map((event, index) => {
              const amount = turn(index);
              const angle = -179 * amount;
              return (
                <article
                  className="storybook-sheet"
                  onTransitionEnd={(e) => {
                    if (e.target === e.currentTarget && e.propertyName === "transform" && turning === index) finishTurn();
                  }}
                  key={`${event.date}-${event.title}`}
                  style={{
                    transform: `rotateY(${angle}deg)`,
                    zIndex: turning === index ? events.length + 2 : amount >= 0.999 ? index + 1 : events.length - index,
                  }}
                  aria-hidden={index !== current}
                >
                  <div className="storybook-page-front">
                    <span className="storybook-page-sticker" aria-hidden="true">
                      <i className="storybook-glimmer" />
                    </span>
                    <span className="storybook-page-number">
                      CHAPTER {String(index + 1).padStart(2, "0")}
                    </span>
                    <div
                      className={`storybook-polaroid story-photo-${index % 3}`}
                    >
                      <img
                        src={event.photo || "/images/fav1.jpg"}
                        alt={event.title}
                        loading={index < 2 ? "eager" : "lazy"}
                        style={{ objectPosition: event.objectPosition ?? "center center" }}
                      />
                      <span>M &amp; G · {event.date.split(", ").at(-1)}</span>
                    </div>
                    <span
                      className="storybook-pressed-sprig"
                      aria-hidden="true"
                    />
                    <p className="storybook-date">{event.date}</p>
                    <h3>{event.title}</h3>
                    <p className="storybook-description">{event.description}</p>
                    <span className="storybook-page-corner"><i className="storybook-glimmer" /></span>
                  </div>
                  <div className="storybook-page-back" aria-hidden="true">
                    <span className="storybook-back-mark">M &amp; G</span>
                    <span className="storybook-back-star"><i className="storybook-glimmer" /></span>
                  </div>
                </article>
              );
            })}
            <div className="storybook-spine" aria-hidden="true" />
          </div>
          <div className="storybook-mobile-book" aria-label="Our story, one chapter at a time">
            <div className="storybook-mobile-page" key={page}>
              <div className="storybook-mobile-topline">
                <span>CHAPTER {String(page + 1).padStart(2, "0")}</span>
                <i className="storybook-glimmer" aria-hidden="true" />
              </div>
              <div className="storybook-mobile-polaroid">
                <img
                  src={events[page]?.photo || "/images/fav1.jpg"}
                  alt={events[page]?.title || "Our story"}
                  style={{ objectPosition: events[page]?.objectPosition ?? "center center" }}
                />
                <span>M &amp; G · {events[page]?.date.split(", ").at(-1)}</span>
              </div>
              <div className="storybook-mobile-caption">
                <p className="storybook-date">{events[page]?.date}</p>
                <h3>{events[page]?.title}</h3>
                <p className="storybook-description">{events[page]?.description}</p>
              </div>
              <img className="storybook-mobile-flower" src="/images/pressed-wildflowers-blue.webp" alt="" />
            </div>
          </div>
          <button
            className="storybook-turn-tab storybook-turn-prev"
            type="button"
            onClick={() => goToPage(-1)}
            disabled={page === 0}
            aria-label="Turn to previous chapter"
            title="Previous chapter"
          ><span aria-hidden="true">‹</span></button>
          <button
            className="storybook-turn-tab storybook-turn-next"
            type="button"
            onClick={() => goToPage(1)}
            disabled={page === events.length - 1}
            aria-label="Turn to next chapter"
            title="Next chapter"
          ><span aria-hidden="true">›</span></button>
        </div>
        <div
          className="storybook-progress"
          aria-label={`Chapter ${current + 1} of ${events.length}`}
        >
          <span>
            {String(current + 1).padStart(2, "0")} /{" "}
            {String(events.length).padStart(2, "0")}
          </span>
          <div className="storybook-track"><div style={{ width: `${progress * 100}%` }} /></div>
        </div>
      </div>
    </section>
  );
}
