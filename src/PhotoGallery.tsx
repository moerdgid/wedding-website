import { useEffect, useRef, useState } from "react";
import { galleryPhotos } from "./galleryPhotos";

export default function PhotoGallery() {
  const [active, setActive] = useState<number | null>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const preloaded = useRef<Map<string, HTMLImageElement>>(new Map());
  const previousFocus = useRef<HTMLElement | null>(null);
  const open = (index: number) => {
    previousFocus.current = document.activeElement as HTMLElement;
    setActive(index);
  };
  const close = () => {
    setActive(null);
    requestAnimationFrame(() => previousFocus.current?.focus());
  };
  useEffect(() => {
    if (active === null) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButton.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight")
        setActive((i) => (i === null ? null : (i + 1) % galleryPhotos.length));
      if (event.key === "ArrowLeft")
        setActive((i) =>
          i === null
            ? null
            : (i - 1 + galleryPhotos.length) % galleryPhotos.length,
        );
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
  }, [active]);

  useEffect(() => {
    if (active === null) return;
    for (const offset of [-1, 1, 2]) {
      const photo = galleryPhotos[(active + offset + galleryPhotos.length) % galleryPhotos.length];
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
          <p>A few photographs of the two of us.</p>
          <button
            className="gallery-open-button"
            type="button"
            onClick={() => open(0)}
          >
            Flip through the album <span aria-hidden="true">↗</span>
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
              aria-label={`Open photo album at photo ${index + 1}: ${photo.alt}`}
            >
              <span className="gallery-polaroid-image">
                <img src={"thumbnail" in photo ? photo.thumbnail : photo.src} alt={photo.alt} loading="lazy" decoding="async" />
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
              <span className="gallery-viewer-count">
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
              onClick={() =>
                setActive(
                  (active - 1 + galleryPhotos.length) % galleryPhotos.length,
                )
              }
              aria-label="Previous photo"
            >
              ←
            </button>
            <figure>
              <img
                src={galleryPhotos[active].src}
                alt={galleryPhotos[active].alt}
                decoding="async"
              />
              <figcaption>{galleryPhotos[active].caption}</figcaption>
            </figure>
            <button
              type="button"
              className="gallery-viewer-arrow"
              onClick={() => setActive((active + 1) % galleryPhotos.length)}
              aria-label="Next photo"
            >
              →
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
