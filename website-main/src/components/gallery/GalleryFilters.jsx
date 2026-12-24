import { useLayoutEffect, useRef } from 'react';
import './GalleryFilters.css';

/** Plain text tabs with one line that slides under the chosen category. */
export default function GalleryFilters({ categories, active, onChange, label = 'Filter gallery by category' }) {
  const barRef = useRef(null);
  const listRef = useRef(null);
  const lineRef = useRef(null);

  useLayoutEffect(() => {
    const bar = barRef.current;
    const list = listRef.current;
    const line = lineRef.current;
    const tab = list.querySelector('[aria-pressed="true"]');

    const moveLine = () => {
      line.style.transform = `translateX(${tab.offsetLeft}px) scaleX(${tab.offsetWidth / 100})`;
    };
    moveLine();
    // On phones the row scrolls sideways: keep the chosen tab in the middle
    bar.scrollTo({ left: tab.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2, behavior: 'smooth' });

    const observer = new ResizeObserver(moveLine); // tab widths change when the web font arrives
    observer.observe(list);
    return () => observer.disconnect();
  }, [active]);

  return (
    <div ref={barRef} className="g-filters">
      <div ref={listRef} className="g-filters__list" role="toolbar" aria-label={label}>
        {categories.map((category) => (
          <button
            key={category.key}
            type="button"
            className="g-filter"
            aria-pressed={active === category.key}
            onClick={() => onChange(category.key)}
          >
            {category.label}
          </button>
        ))}
        <span ref={lineRef} className="g-filters__line" aria-hidden="true" />
      </div>
    </div>
  );
}
