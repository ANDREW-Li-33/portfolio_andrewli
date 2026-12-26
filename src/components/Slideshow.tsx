import { useEffect, useRef, useState } from 'react';
import type { LightboxMedia } from './Lightbox';
import { ChevronLeftIcon, ChevronRightIcon } from './Icons';

interface SlideshowProps {
  media: LightboxMedia[];
  /** Open the shared Lightbox at this index. */
  onOpen: (index: number) => void;
  /** Accessible name, e.g. "3D reconstruction". */
  label: string;
}

/**
 * Compact one-at-a-time media viewer. Slides change only when the viewer
 * asks (no auto-advance). Media loads only when the slideshow is near the
 * viewport, and only for the current slide, so a page with several large
 * videos doesn't download them all up front. Clicking a slide
 * opens it in the shared Lightbox. Every slide shares one fixed-ratio
 * stage so the page doesn't jump between slides.
 */
export default function Slideshow({ media, onOpen, label }: SlideshowProps) {
  const [index, setIndex] = useState(0);
  const [near, setNear] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const count = media.length;
  const current = media[index];
  const step = (delta: number) => setIndex((i) => (i + delta + count) % count);

  useEffect(() => {
    // .site (not the window) is the scroll container.
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setNear(true); },
      { root: document.querySelector('.site'), rootMargin: '400px 0px' },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <figure ref={ref} className="slideshow" role="group" aria-roledescription="carousel" aria-label={label}>
      <button
        type="button"
        className="slideshow-stage"
        onClick={() => onOpen(index)}
        aria-label={`Expand ${current.alt || 'media'}`}
      >
        {near && (current.kind === 'video'
          ? <video key={current.src} src={current.src} autoPlay loop muted playsInline />
          : <img key={current.src} src={current.src} alt={current.alt} />)}
      </button>
      <div className="slideshow-bar">
        {count > 1 && (
          <button type="button" className="slideshow-nav" onClick={() => step(-1)} aria-label="Previous slide">
            <ChevronLeftIcon />
          </button>
        )}
        <figcaption aria-live="polite">
          {current.caption}
          {count > 1 && <span className="slideshow-count">{index + 1} / {count}</span>}
        </figcaption>
        {count > 1 && (
          <button type="button" className="slideshow-nav" onClick={() => step(1)} aria-label="Next slide">
            <ChevronRightIcon />
          </button>
        )}
      </div>
    </figure>
  );
}
