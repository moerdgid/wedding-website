import { useEffect, useRef, useState, type TouchEvent } from "react";
import "./storybook.css";

type StoryEvent = {
  date: string;
  title: string;
  description: string;
  photo?: string;
  objectPosition?: string;
};

type MobileTurn = { from: number; direction: "next" | "previous" };

function MobilePage({ event, index, total }: { event?: StoryEvent; index: number; total: number }) {
  return (
    <>
      <div className="storybook-mobile-topline">
        <span>CHAPTER {String(index + 1).padStart(2, "0")} OF {String(total).padStart(2, "0")}</span>
        <i className="storybook-glimmer" aria-hidden="true" />
      </div>
      <div className="storybook-mobile-polaroid">
        <img
          src={event?.photo || "/images/fav1.jpg"}
          alt={event?.title || "Our story"}
          loading="lazy"
          decoding="async"
          style={{ objectPosition: event?.objectPosition ?? "center center" }}
        />
        <span>M &amp; G · {event?.date.split(", ").at(-1)}</span>
      </div>
      <div className="storybook-mobile-caption">
        <p className="storybook-date">{event?.date}</p>
        <h3>{event?.title}</h3>
        <p className="storybook-description">{event?.description}</p>
      </div>
      <img className="storybook-mobile-flower" src="/images/pressed-wildflowers-blue.webp" alt="" />
    </>
  );
}

export default function Storybook({ events }: { events: StoryEvent[] }) {
  const [page, setPage] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [ready, setReady] = useState(false);
  const [turning, setTurning] = useState<number | null>(null);
  const [mobileTurn, setMobileTurn] = useState<MobileTurn | null>(null);
  const turningRef = useRef(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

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
    if (turningRef.current) return;
    const next = Math.max(0, Math.min(events.length - 1, page + direction));
    if (next === page) return;

    const mobileLayout = window.matchMedia("(max-width: 760px)").matches;
    const motionReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (mobileLayout) {
      if (!motionReduced) {
        // The outgoing sheet keeps its original key and lifts off the next page.
        turningRef.current = true;
        setMobileTurn({ from: page, direction: direction > 0 ? "next" : "previous" });
      }
      setPage(next);
      return;
    }

    const sheetIndex = direction > 0 ? page : next;
    turningRef.current = true;
    setTurning(sheetIndex);
    setPage(next);
    if (reduceMotion) {
      turningRef.current = false;
      setTurning(null);
    }
  };

  const finishTurn = () => {
    turningRef.current = false;
    setTurning(null);
  };

  const finishMobileTurn = () => {
    turningRef.current = false;
    setMobileTurn(null);
  };

  // Recover if a transition is interrupted by a resize or tab switch.
  useEffect(() => {
    if (turning === null) return;
    const timeout = window.setTimeout(() => {
      turningRef.current = false;
      setTurning(null);
    }, 1100);
    return () => window.clearTimeout(timeout);
  }, [turning]);

  useEffect(() => {
    if (!mobileTurn) return;
    const timeout = window.setTimeout(() => {
      turningRef.current = false;
      setMobileTurn(null);
    }, 850);
    return () => window.clearTimeout(timeout);
  }, [mobileTurn]);

  function startSwipe(event: TouchEvent<HTMLElement>) {
    const touch = event.touches[0];
    touchStart.current = event.touches.length === 1 && touch
      ? { x: touch.clientX, y: touch.clientY }
      : null;
  }

  function endSwipe(event: TouchEvent<HTMLElement>) {
    const start = touchStart.current;
    touchStart.current = null;
    const touch = event.changedTouches[0];
    if (!start || !touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy) * 1.35) {
      goToPage(dx < 0 ? 1 : -1);
    }
  }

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
          <p className="storybook-desktop-intro">
            A few favorite chapters from our story, collected along the way.
          </p>
          <p className="storybook-mobile-intro">
            Swipe or tap the arrows to see all {events.length} photos.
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
            onTouchStart={startSwipe}
            onTouchEnd={endSwipe}
            onTouchCancel={() => { touchStart.current = null; }}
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
                        loading="lazy"
                        decoding="async"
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
          <div
            className="storybook-mobile-book"
            aria-label="Our story, one chapter at a time"
            onTouchStart={startSwipe}
            onTouchEnd={endSwipe}
            onTouchCancel={() => { touchStart.current = null; }}
          >
            <div className="storybook-mobile-leaves">
              {(mobileTurn ? [page, mobileTurn.from] : [page]).map((index) => {
                const outgoing = mobileTurn?.from === index;
                return (
                  <div
                    key={index}
                    className={`storybook-mobile-page${outgoing ? ` storybook-mobile-turning-page turn-${mobileTurn?.direction}` : ""}`}
                    aria-hidden={outgoing}
                    onAnimationEnd={(event) => {
                      if (outgoing && event.target === event.currentTarget) finishMobileTurn();
                    }}
                  >
                    <MobilePage event={events[index]} index={index} total={events.length} />
                  </div>
                );
              })}
            </div>
            <div className="storybook-mobile-edge-controls" role="group" aria-label="Turn scrapbook pages">
              <button
                type="button"
                className="storybook-mobile-edge-button edge-prev"
                onClick={() => goToPage(-1)}
                disabled={page === 0 || mobileTurn !== null}
                aria-label="Turn to previous chapter"
                data-at-end={page === 0}
              >
                <span aria-hidden="true">‹</span>
              </button>
              <button
                type="button"
                className="storybook-mobile-edge-button edge-next"
                onClick={() => goToPage(1)}
                disabled={page === events.length - 1 || mobileTurn !== null}
                aria-label="Turn to next chapter"
                data-at-end={page === events.length - 1}
              >
                <span aria-hidden="true">›</span>
              </button>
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
          <span aria-live="polite" aria-atomic="true">
            {String(current + 1).padStart(2, "0")} /{" "}
            {String(events.length).padStart(2, "0")}
          </span>
          <div className="storybook-track"><div style={{ width: `${progress * 100}%` }} /></div>
        </div>
      </div>
    </section>
  );
}
