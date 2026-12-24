import { useEffect, useRef, useState } from 'react';
import './BlogSlider.css';

const HOLD = 2800; // time each blog stays in the middle
const SWIPE = 40; // px

/** Phones: one blog poster in the middle, its neighbours at the sides, moving on its own. */
export default function BlogSlider({ blogs }) {
  const [current, setCurrent] = useState(0);
  const [touching, setTouching] = useState(false);
  const [inView, setInView] = useState(false);
  const sliderRef = useRef(null);
  const startX = useRef(0);
  const swiped = useRef(false);
  const total = blogs.length;

  const move = (step) => setCurrent((index) => (index + step + total) % total);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.3 });
    observer.observe(sliderRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || touching || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setTimeout(() => setCurrent((index) => (index + 1) % total), HOLD);
    return () => clearTimeout(timer);
  }, [current, inView, touching, total]);

  const onPointerDown = (event) => {
    startX.current = event.clientX;
    swiped.current = false;
    setTouching(true);
  };
  const onPointerUp = (event) => {
    setTouching(false);
    const distance = event.clientX - startX.current;
    if (Math.abs(distance) < SWIPE) return;
    swiped.current = true;
    move(distance < 0 ? 1 : -1);
  };

  // 0 is the middle, 1 the right side, -1 the left side
  const placeOf = (index) => {
    const offset = (index - current + total) % total;
    return offset === total - 1 ? -1 : offset;
  };

  const onCardClick = (event, place) => {
    if (swiped.current || place !== 0) event.preventDefault();
    if (!swiped.current && place !== 0) move(place);
  };

  return (
    <div className="blog-slider" ref={sliderRef}>
      <div
        className="blog-slider__stage"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => setTouching(false)}
        onPointerLeave={() => setTouching(false)}
      >
        {blogs.map((blog, index) => {
          const place = placeOf(index);
          return (
            <a
              key={blog.id}
              href={blog.readMoreUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="blog-slider__card"
              data-place={place}
              aria-label={`Read ${blog.title}`}
              tabIndex={place === 0 ? 0 : -1}
              draggable="false"
              onClick={(event) => onCardClick(event, place)}
            >
              <img src={`/blog-thumbs${blog.imageSrc}`} alt="" loading="lazy" draggable="false" />
            </a>
          );
        })}
      </div>

      {/* All texts share one cell, so the height never changes */}
      <div className="blog-slider__texts">
        {blogs.map((blog, index) => (
          <div key={blog.id} className={index === current ? 'is-current' : ''} aria-hidden={index !== current}>
            <h3>{blog.title}</h3>
            <p>{blog.excerpt}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
