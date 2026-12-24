import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { heroEvents } from '../data/events';

const MAX_WAIT = 2000; // on a slow network, don't hold the page for the posters
const MIN_TIME = 900; // long enough for the line under the title to fill
const HOLD = 2400; // from one change to the next; the move itself takes 1.1s of it

const TOTAL = heroEvents.length;

/** The letters come up softly one after another. Words stay whole when the name wraps. */
function EventName({ name }: { name: string }) {
  let index = 0;
  return (
    <>
      <span className="sr-only">{name}</span>
      <strong aria-hidden="true">
        {name.split(' ').map((word, w) => (
          <Fragment key={w}>
            {w > 0 && ' '}
            <span className="ev-hero__word">
              {[...word].map((letter, i) => (
                <span key={i} style={{ '--i': index++ } as CSSProperties}>{letter}</span>
              ))}
            </span>
          </Fragment>
        ))}
      </strong>
    </>
  );
}

type Props = { paused: boolean; onOpen: (index: number) => void };

/**
 * Opens with only the title in the middle of the screen, while the posters load.
 * Then it glides to its place, the stack of posters appears, and they start taking turns.
 */
export default function Hero({ paused, onOpen }: Props) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [open, setOpen] = useState(reducedMotion);
  const [front, setFront] = useState(0);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [inView, setInView] = useState(true);
  const heroRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const current = heroEvents[front];
  const running = open && !paused && inView && !reducedMotion;

  // How far the title must move from its own place to the middle of the screen
  useLayoutEffect(() => {
    if (open) return;
    const place = () => {
      const title = titleRef.current!;
      title.style.transform = 'none';
      const box = title.getBoundingClientRect();
      title.style.transform = '';
      title.style.setProperty('--dx', `${(document.documentElement.clientWidth - box.width) / 2 - box.left}px`);
      title.style.setProperty('--dy', `${(window.innerHeight - box.height) / 2 - box.top}px`);
    };
    place();
    // The title changes width when its font arrives, so measure again then
    const observer = new ResizeObserver(place);
    observer.observe(titleRef.current!);
    window.addEventListener('resize', place);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', place);
    };
  }, [open]);

  useEffect(() => {
    if (open) return;
    let cancelled = false;
    const wait = (ms: number) => new Promise((done) => { window.setTimeout(done, ms); });
    const posters = heroEvents.map(({ poster }) => {
      const image = new Image();
      image.src = poster;
      return image.decode().catch(() => {});
    });
    Promise.all([wait(MIN_TIME), Promise.race([Promise.all(posters), wait(MAX_WAIT)])])
      .then(() => { if (!cancelled) setOpen(true); });
    return () => { cancelled = true; };
  }, [open]);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.25 });
    observer.observe(heroRef.current!);
    return () => observer.disconnect();
  }, []);

  const bringForward = (index: number) => {
    setLeaving(front);
    setFront(index);
  };

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => {
      setLeaving(front);
      setFront((front + 1) % TOTAL);
    }, HOLD);
    return () => window.clearTimeout(timer);
  }, [front, running]);

  const scrollToEvents = () => {
    document.getElementById('explore-events')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <section
      ref={heroRef}
      className={`ev-hero ${open ? 'is-open' : 'is-loading'}`}
      style={{ '--glow': current.glow } as CSSProperties}
    >
      <div className="ev-hero__copy">
        <h1 ref={titleRef} className="ev-hero__title">EVENTS</h1>
        <div className="ev-hero__details">
          <div className="ev-hero__names">
            {heroEvents.map((event, i) => (i === front || i === leaving) && (
              <p key={event.id} className={`ev-hero__now${i === front ? '' : ' is-out'}`} aria-hidden={i !== front}>
                <EventName name={event.title.split(' | ')[0].split(':')[0]} />
                <span>{event.date}</span>
              </p>
            ))}
          </div>
          <button type="button" className="main-button" onClick={scrollToEvents}>Explore Events</button>
        </div>
      </div>

      <div className="ev-hero__side">
        <div className="ev-hero__glow" aria-hidden="true" />
        <div className="ev-deck">
          {heroEvents.map((event, i) => {
            const position = (i - front + TOTAL) % TOTAL;
            return (
              <button
                key={event.id}
                type="button"
                className={`ev-deck__card${leaving === i && position !== 0 ? ' is-leaving' : ''}`}
                data-position={position}
                data-poster={`hero-${event.id}`}
                aria-label={position === 0 ? `Open ${event.title}` : `Show ${event.title}`}
                onClick={() => (position === 0 ? onOpen(i) : bringForward(i))}
              >
                <img src={event.poster} alt="" draggable="false" />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
