import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import './GalleryLightbox.css';

const GROW = { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' };
const SWIPE_DISTANCE = 50;

// Transform that places `to` exactly over `from`
const placeOver = (from, to) =>
  `translate(${from.left + from.width / 2 - to.left - to.width / 2}px, ${from.top + from.height / 2 - to.top - to.height / 2}px) scale(${from.width / to.width})`;

/** Full-screen viewer. The photo grows out of its card and shrinks back into it. */
export default function GalleryLightbox({ photos, index, onIndexChange, onClose, getCard, thumbSrc, viewSrc, ratioOf }) {
  const frameRef = useRef(null);
  const closeRef = useRef(null);
  const closingRef = useRef(false);
  const dragRef = useRef(null);
  const [closing, setClosing] = useState(false);
  const [direction, setDirection] = useState(0);
  const photo = photos[index];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // The card's box, if it's on screen to animate from or to
  const cardBox = useCallback((id) => {
    const box = getCard(id)?.getBoundingClientRect();
    return box && box.bottom > 0 && box.top < window.innerHeight ? box : null;
  }, [getCard]);

  useLayoutEffect(() => {
    const from = cardBox(photo.id);
    if (from && !reducedMotion) {
      frameRef.current.animate(
        [{ transform: placeOver(from, frameRef.current.getBoundingClientRect()) }, { transform: 'none' }], GROW
      );
    }
    const opener = document.activeElement;
    closeRef.current.focus({ preventScroll: true });
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
      opener?.focus?.({ preventScroll: true });
    };
    // Runs once: later photos slide in instead
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const close = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    setClosing(true);
    const to = cardBox(photo.id);
    const animation = frameRef.current.animate(
      to && !reducedMotion
        ? [{ transform: 'none' }, { transform: placeOver(to, frameRef.current.getBoundingClientRect()) }]
        : [{ opacity: 1 }, { opacity: 0 }],
      { duration: 300, easing: 'ease-in-out', fill: 'forwards' }
    );
    animation.finished.then(onClose, onClose);
  }, [cardBox, onClose, photo.id, reducedMotion]);

  const step = useCallback((by) => {
    if (closingRef.current || photos.length < 2) return;
    setDirection(by);
    onIndexChange((index + by + photos.length) % photos.length);
  }, [index, onIndexChange, photos.length]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [close, step]);

  // Swipe: the photo follows the finger, then moves on or springs back
  const onTouchStart = (e) => {
    dragRef.current = e.touches.length === 1 ? { x: e.touches[0].clientX, dx: 0 } : null;
  };
  const onTouchMove = (e) => {
    if (!dragRef.current) return;
    dragRef.current.dx = e.touches[0].clientX - dragRef.current.x;
    frameRef.current.style.transform = `translateX(${dragRef.current.dx}px)`;
  };
  const onTouchEnd = () => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag) return;
    const frame = frameRef.current;
    frame.style.transform = '';
    if (Math.abs(drag.dx) > SWIPE_DISTANCE) step(drag.dx < 0 ? 1 : -1);
    else if (drag.dx) frame.animate([{ transform: `translateX(${drag.dx}px)` }, { transform: 'none' }], GROW);
  };

  // Get the neighbours ready, so the next photo is there at once
  useEffect(() => {
    const timer = setTimeout(() => {
      [1, -1].forEach((by) => { new Image().src = viewSrc(photos[(index + by + photos.length) % photos.length].src); });
    }, 350);
    return () => clearTimeout(timer);
  }, [index, photos, viewSrc]);

  const ratio = ratioOf(photo);

  return createPortal(
    <div
      className={`g-lightbox${closing ? ' is-closing' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={photo.caption}
      onClick={(e) => { if (!e.target.closest('button, .g-lb-photo')) close(); }}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onTouchCancel={onTouchEnd}
    >
      <div ref={frameRef} className="g-lb-frame">
        <img
          key={photo.id}
          className={`g-lb-photo${direction > 0 ? ' from-right' : direction < 0 ? ' from-left' : ''}`}
          src={viewSrc(photo.src)}
          decoding="async"
          // A new photo without a screen-sized copy opens the original
          onError={(e) => { if (!e.currentTarget.src.endsWith(encodeURI(photo.src))) e.currentTarget.src = photo.src; }}
          alt={photo.caption}
          draggable="false"
          // The small copy shows straight away while the full photo downloads
          style={{ '--ratio': ratio, backgroundImage: `url("${getCard(photo.id)?.querySelector('img')?.currentSrc || thumbSrc(photo.src)}")` }}
        />
      </div>

      <div className="g-lb-meta">
        {photo.caption}
        {photo.description && ` — ${photo.description}`}
        <span className="g-lb-count">{index + 1} / {photos.length}</span>
      </div>

      <button ref={closeRef} className="g-lb-close" onClick={close} aria-label="Close">✕</button>
      <button className="g-lb-nav g-lb-prev" onClick={() => step(-1)} aria-label="Previous photo">‹</button>
      <button className="g-lb-nav g-lb-next" onClick={() => step(1)} aria-label="Next photo">›</button>
    </div>,
    document.body
  );
}
