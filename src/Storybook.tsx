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
  const sectionRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);
  const snapLock = useRef(false);
  const snapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReduceMotion(preference.matches);
    updatePreference();
    preference.addEventListener("change", updatePreference);
    return () => preference.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    if (reduceMotion) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const section = sectionRef.current;
        if (!section) return;
        const rect = section.getBoundingClientRect();
        const available = Math.max(1, rect.height - window.innerHeight);
        setProgress(Math.max(0, Math.min(1, -rect.top / available)));
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [reduceMotion]);

  // One deliberate wheel gesture advances one complete page, with a short
  // transition lock to avoid skipping chapters on trackpads.
  useEffect(() => {
    if (reduceMotion || events.length === 0) return;
    const onWheel = (event: WheelEvent) => {
      const section = sectionRef.current;
      if (!section || event.ctrlKey) return;
      const rect = section.getBoundingClientRect();
      const active = rect.top <= 5 && rect.bottom >= window.innerHeight - 5;
      if (!active) return;
      const range = Math.max(1, section.offsetHeight - window.innerHeight);
      const currentStep = Math.round((-rect.top / range) * events.length);
      const direction = Math.sign(event.deltaY);
      if (!direction) return;
      // At the ends, let the visitor continue scrolling to the rest of the site.
      if (
        (currentStep === 0 && direction < 0) ||
        (currentStep === events.length && direction > 0)
      )
        return;
      event.preventDefault();
      if (snapLock.current) return;
      snapLock.current = true;
      const nextStep = Math.max(
        0,
        Math.min(events.length, currentStep + direction),
      );
      const sectionTop = window.scrollY + rect.top;
      window.scrollTo({
        top: sectionTop + (range * nextStep) / events.length,
        behavior: "smooth",
      });
      if (snapTimer.current) clearTimeout(snapTimer.current);
      snapTimer.current = setTimeout(() => {
        snapLock.current = false;
      }, 680);
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      window.removeEventListener("wheel", onWheel);
      if (snapTimer.current) clearTimeout(snapTimer.current);
    };
  }, [reduceMotion, events.length]);

  // Each milestone occupies one scroll interval. The next sheet turns around the book spine.
  const turn = (index: number) =>
    Math.max(0, Math.min(1, progress * events.length - index));
  const current = Math.min(
    events.length - 1,
    Math.floor(progress * events.length),
  );

  return (
    <section
      id="our-story"
      ref={sectionRef}
      className={`storybook-section ${reduceMotion ? "storybook-reduced" : ""}`}
      style={{ "--story-steps": events.length } as React.CSSProperties}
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
          >
            <div className="storybook-cover" aria-hidden="true" />
            <div className="storybook-binding" aria-hidden="true" />
            <span className="storybook-cover-stamp" aria-hidden="true">
              OUR LITTLE
              <br />
              LOVE STORY <b>✳</b>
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
                ✦ &nbsp; ♡ &nbsp; ✳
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
                  key={`${event.date}-${event.title}`}
                  style={{
                    transform: `rotateY(${angle}deg)`,
                    zIndex: amount >= 0.999 ? index + 1 : events.length - index,
                  }}
                  aria-hidden={
                    !reduceMotion && (index !== current || amount > 0.85)
                  }
                >
                  <div className="storybook-page-front">
                    <span className="storybook-page-sticker" aria-hidden="true">
                      {["✿", "✳", "♡", "✦"][index % 4]}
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
                    <span className="storybook-page-corner">✳</span>
                  </div>
                  <div className="storybook-page-back" aria-hidden="true">
                    <span className="storybook-back-mark">M &amp; G</span>
                    <span className="storybook-back-star">✳</span>
                  </div>
                </article>
              );
            })}
            <div className="storybook-spine" aria-hidden="true" />
          </div>
        </div>
        <div
          className="storybook-progress"
          aria-label={`Chapter ${current + 1} of ${events.length}`}
        >
          <span>
            {String(current + 1).padStart(2, "0")} /{" "}
            {String(events.length).padStart(2, "0")}
          </span>
          <div className="storybook-track">
            <div style={{ width: `${progress * 100}%` }} />
          </div>
          <a className="storybook-skip" href="#gallery">
            Skip the story ↓
          </a>
        </div>
      </div>
    </section>
  );
}
