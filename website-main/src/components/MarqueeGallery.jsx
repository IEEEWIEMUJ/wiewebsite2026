import { useCallback, useRef, useState } from 'react';
import GalleryLightbox from './gallery/GalleryLightbox';
import { blurOf } from '../data/galleryBlur';
import { photoRatios } from './gallery/photoRatios';
import './MarqueeGallery.css';

const ratioOf = (photo) => photoRatios[photo.id] ?? 1.333;

function Row({ photos, reverse, thumbSrc, thumbSet, onOpen }) {
  // The copies keep the loop seamless on wide screens; only the first is for keyboards and screen readers
  return (
    <div className={`marquee-row${reverse ? ' reverse' : ''}`}>
      <div className="marquee-track" style={{ '--photos': photos.length }}>
        {[0, 1, 2].map((copy) => photos.map((photo) => (
          <button
            key={`${copy}-${photo.id}`}
            type="button"
            className="marquee-item"
            data-photo={photo.id}
            style={{ aspectRatio: ratioOf(photo), backgroundImage: blurOf(photo.src) }}
            aria-label={`Open photo: ${photo.caption}`}
            aria-hidden={copy > 0}
            tabIndex={copy > 0 ? -1 : 0}
            onClick={(event) => onOpen(photo, event.currentTarget)}
          >
            <img
              sizes={`(max-width: 767px) ${Math.round(170 * ratioOf(photo))}px, calc(clamp(150px, 25vh, 300px) * ${ratioOf(photo)})`}
              srcSet={thumbSet(photo.src)}
              src={thumbSrc(photo.src)}
              alt=""
              loading="lazy"
              decoding="async"
              draggable="false"
            />
            <span className="marquee-name">{photo.caption}</span>
          </button>
        )))}
      </div>
    </div>
  );
}

/** Two rows of photos gliding in opposite directions. A click opens the full-screen viewer. */
export default function MarqueeGallery({ photos, thumbSrc, thumbSet, viewSrc }) {
  const [openIndex, setOpenIndex] = useState(null);
  const containerRef = useRef(null);
  const clickedRef = useRef(null);
  const half = Math.ceil(photos.length / 2);

  const open = (photo, card) => {
    clickedRef.current = card;
    setOpenIndex(photos.indexOf(photo));
  };
  const close = useCallback(() => setOpenIndex(null), []);

  // Each photo is in the row three times: use the clicked one, or whichever is on screen
  const getCard = useCallback((id) => {
    if (clickedRef.current?.dataset.photo === String(id)) return clickedRef.current;
    return [...containerRef.current.querySelectorAll(`[data-photo="${id}"]`)].find((card) => {
      const box = card.getBoundingClientRect();
      return box.right > 0 && box.left < window.innerWidth;
    });
  }, []);

  return (
    <div ref={containerRef} className={`marquee-container${openIndex !== null ? ' is-paused' : ''}`}>
      <Row photos={photos.slice(0, half)} thumbSrc={thumbSrc} thumbSet={thumbSet} onOpen={open} />
      <Row photos={photos.slice(half)} reverse thumbSrc={thumbSrc} thumbSet={thumbSet} onOpen={open} />
      {openIndex !== null && (
        <GalleryLightbox
          photos={photos}
          index={openIndex}
          onIndexChange={setOpenIndex}
          onClose={close}
          getCard={getCard}
          thumbSrc={thumbSrc}
          viewSrc={viewSrc}
          ratioOf={ratioOf}
        />
      )}
    </div>
  );
}
