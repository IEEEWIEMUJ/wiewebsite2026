import { useEffect, useRef } from 'react';
import './GalleryWall.css';

const COPIES = 3; // enough repeats for a seamless loop on tall screens

/** Slanted columns of photos drifting behind the page title. `photos` is [{ id, src, srcSet, ratio }]. */
export default function GalleryWall({ photos, columns }) {
  const wallRef = useRef(null);
  // Real column width on laptops. Phones ask for less, as the small copy is sharp enough there
  const sizes = columns > 3 ? `calc(${128 / columns}vw - 13px)` : '150px';

  useEffect(() => {
    const wall = wallRef.current;
    const hasMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // The wall straightens and fades as it scrolls away into the grid
    const [slant, tint, shade] = ['slant', 'tint', 'shade'].map((part) => wall.querySelector(`.g-wall__${part}`));
    let left = -1;
    const onScroll = () => {
      const progress = Number(Math.min(Math.max(-wall.getBoundingClientRect().top / (wall.offsetHeight * 0.8), 0), 1).toFixed(3));
      if (progress === left) return;
      left = progress;
      wall.style.opacity = 1 - progress;
      wall.style.visibility = progress === 1 ? 'hidden' : '';
      wall.classList.toggle('is-away', progress === 1);
      slant.style.transform = `rotate(${-9 * (1 - progress)}deg)`;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    // Photos show in full colour around the mouse; until it moves, the light wanders on its own
    let frame;
    let observer;
    const mouse = { x: 0, y: 0, active: false };
    const light = { x: window.innerWidth * 0.25, y: window.innerHeight * 0.4 };
    const onMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    };
    const onLeave = () => { mouse.active = false; };

    if (hasMouse && !reducedMotion) {
      const tick = (now) => {
        const box = wall.getBoundingClientRect();
        const t = now / 1000;
        const x = mouse.active ? mouse.x - box.left : box.width * (0.5 + 0.36 * Math.cos(t * 0.23));
        const y = mouse.active ? mouse.y - box.top : box.height * (0.48 + 0.3 * Math.sin(t * 0.37));
        const follow = mouse.active ? 0.12 : 0.02;
        light.x += (x - light.x) * follow;
        light.y += (y - light.y) * follow;
        [tint, shade].forEach((layer) => {
          layer.style.setProperty('--light-x', `${light.x.toFixed(1)}px`);
          layer.style.setProperty('--light-y', `${light.y.toFixed(1)}px`);
        });
        frame = requestAnimationFrame(tick);
      };
      window.addEventListener('mousemove', onMove, { passive: true });
      document.documentElement.addEventListener('mouseleave', onLeave);
      observer = new IntersectionObserver(([entry]) => {
        cancelAnimationFrame(frame);
        if (entry.isIntersecting) frame = requestAnimationFrame(tick);
      });
      observer.observe(wall);
    }

    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mousemove', onMove);
      document.documentElement.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <div ref={wallRef} className="g-wall" aria-hidden="true">
      <div className="g-wall__slant">
        {Array.from({ length: columns }, (_, c) => {
          const column = photos.filter((_, i) => i % columns === c);
          return (
            <div key={c} className="g-wall__column">
              <div className={`g-wall__track${c % 2 ? ' g-wall__track--down' : ''}`} style={{ '--copies': COPIES }}>
                {Array.from({ length: COPIES }, (_, copy) => column.map((photo) => (
                  <img
                    key={`${copy}-${photo.id}`}
                    sizes={sizes}
                    srcSet={photo.srcSet}
                    src={photo.src}
                    alt=""
                    decoding="async"
                    style={{ aspectRatio: photo.ratio }}
                    ref={(el) => { if (el?.complete) el.classList.add('is-loaded'); }}
                    onLoad={(e) => e.currentTarget.classList.add('is-loaded')}
                  />
                )))}
              </div>
            </div>
          );
        })}
      </div>
      <div className="g-wall__tint" />
      <div className="g-wall__shade" />
      <div className="g-wall__centre" />
    </div>
  );
}
