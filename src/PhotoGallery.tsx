import { useEffect, useRef, useState, type TouchEvent } from "react";
import { galleryPhotos } from "./galleryPhotos";

export default function PhotoGallery() {
  const [active, setActive] = useState<number | null>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const preloaded = useRef<Map<string, HTMLImageElement>>(new Map());
  const previousFocus = useRef<HTMLElement | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const isOpen = active !== null;

  function stepPhoto(direction: number) {
    setActive((index) =>
      index === null
        ? null
        : (index + direction + galleryPhotos.length) % galleryPhotos.length,
    );
  }

  function startSwipe(event: TouchEvent<HTMLElement>) {
    const touch = event.touches[0];
    touchStart.current =
      event.touches.length === 1 && touch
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
      stepPhoto(dx < 0 ? 1 : -1);
    }
  }
  const open = (index: number) => {
    previousFocus.current = document.activeElement as HTMLElement;
    setActive(index);
  };
  const close = () => {
    setActive(null);
    requestAnimationFrame(() =>
      previousFocus.current?.focus({ preventScroll: true }),
    );
  };
  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButton.current?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight") stepPhoto(1);
      if (event.key === "ArrowLeft") stepPhoto(-1);
      if (event.key === "Tab") {
        const controls = Array.from(
          document.querySelectorAll<HTMLButtonElement>(
            ".gallery-viewer button",
          ),
        );
        const first = controls[0],
          last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  useEffect(() => {
    if (active === null) return;
    for (const offset of [-1, 1, 2]) {
      const photo =
        galleryPhotos[
          (active + offset + galleryPhotos.length) % galleryPhotos.length
        ];
      if (preloaded.current.has(photo.src)) continue;
      const img = new Image();
      img.src = photo.src;
      preloaded.current.set(photo.src, img);
      void img.decode?.().catch(() => {});
    }
  }, [active]);

  return (
    <section
      className="gallery-section"
      id="gallery"
      aria-labelledby="gallery-title"
    >
      <div className="wrap gallery-teaser">
        <div className="gallery-teaser-copy">
          <p className="eyebrow">
            THE PHOTO ALBUM <span className="little-line" />
          </p>
          <h2 id="gallery-title">
            For the <em>record.</em>
          </h2>
          <p className="gallery-teaser-description">
            A few photographs of the two of us.
          </p>
          <button
            className="gallery-open-button"
            type="button"
            onClick={() => open(0)}
          >
            View all {galleryPhotos.length} photos{" "}
            <span aria-hidden="true">↗</span>
          </button>
        </div>
        <div
          className="gallery-polaroid-stack"
          aria-label="Preview of our photo album"
        >
          {galleryPhotos.slice(0, 3).map((photo, index) => (
            <button
              key={photo.src}
              className={`gallery-polaroid gallery-polaroid-${index + 1}`}
              type="button"
              onClick={() => open(index)}
              aria-label={`Open photo ${index + 1}${photo.alt ? `: ${photo.alt}` : ""}`}
            >
              <span className="gallery-polaroid-image">
                <img
                  src={"thumbnail" in photo ? photo.thumbnail : photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  decoding="async"
                />
              </span>
              <span className="gallery-polaroid-caption">{photo.caption}</span>
            </button>
          ))}
        </div>
      </div>
      {active !== null && (
        <div
          className="gallery-viewer"
          role="dialog"
          aria-modal="true"
          aria-label="Photo gallery viewer"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <div className="gallery-viewer-top">
            <span>
              M <i>&</i> G{" "}
              <span
                className="gallery-viewer-count"
                aria-live="polite"
                aria-atomic="true"
              >
                {String(active + 1).padStart(2, "0")} /{" "}
                {String(galleryPhotos.length).padStart(2, "0")}
              </span>
            </span>
            <button
              ref={closeButton}
              type="button"
              onClick={close}
              aria-label="Close photo viewer"
            >
              Close ×
            </button>
          </div>
          <div className="gallery-viewer-main">
            <button
              type="button"
              className="gallery-viewer-arrow"
              onClick={() => stepPhoto(-1)}
              aria-label="Previous photo"
            >
              <span aria-hidden="true">←</span>
              <span className="gallery-arrow-label">Previous</span>
            </button>
            <figure
              onTouchStart={startSwipe}
              onTouchEnd={endSwipe}
              onTouchCancel={() => {
                touchStart.current = null;
              }}
            >
              <img
                src={galleryPhotos[active].src}
                alt={
                  galleryPhotos[active].alt || `Engagement photo ${active + 1}`
                }
                decoding="async"
              />
              {galleryPhotos[active].caption && (
                <figcaption>{galleryPhotos[active].caption}</figcaption>
              )}
            </figure>
            <button
              type="button"
              className="gallery-viewer-arrow"
              onClick={() => stepPhoto(1)}
              aria-label="Next photo"
            >
              <span className="gallery-arrow-label">Next</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
