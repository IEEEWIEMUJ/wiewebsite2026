import { startTransition, useEffect, useMemo, useRef, useState } from 'react';
import CoreCard from './CoreCard';
import { hoverLight } from '../hoverLight';
import './team.css';

const MIN_SLIDES = 12; // enough copies that a card never crosses the screen when the row wraps round
const HEAD_HOLD = 2.5; // seconds the Head stays in the centre
const HOLD = 2; // seconds for everyone else
const SPARE = 2; // cards kept ready beyond the visible ones, as a drag moves two at most
const DRAG_START = 6; // px of movement before a press counts as a drag

const rank = ({ designation }) => {
  const role = designation.toLowerCase();
  if (role === 'head') return 0;
  return role.includes('head') ? 1 : 2;
};

/** Head in the centre, Joint Head to the right, then everyone else outwards on alternating sides. */
const arrange = (members) => {
  const left = [];
  const right = [];
  const [head, ...rest] = [...members].sort((a, b) => rank(a) - rank(b));
  rest.forEach((member, i) => (i % 2 ? left.unshift(member) : right.push(member)));
  return { ordered: [...left, head, ...right], headIndex: left.length };
};

// `d` is how far a card is from the centre: 0 is the centre, -1 the left neighbour, and so on.
// Distances are in card widths (--w). Small teams show one card on each side, so nobody appears twice.
const slideStyle = (d, reach) => {
  const far = Math.abs(d);
  const [x, scale, dim] = far === 0 ? [0, 1, 0]
    : far === 1 ? [1.0, 0.86, 0.38]
      : far === 2 ? [1.86, 0.74, 0.66]
        : [2.6, 0.64, 0.8];
  const hidden = far > reach;
  return {
    transform: `translateX(calc(var(--w) * ${Math.sign(d) * x} + var(--drag, 0px))) scale(${scale})`,
    opacity: hidden ? 0 : 1,
    visibility: hidden ? 'hidden' : 'visible',
    zIndex: 10 - Math.min(far, 4),
    '--dim': dim,
  };
};

/** Moves by itself, starting from the Head each time it scrolls into view. */
function Slider({ department, members, headIndex }) {
  const total = members.length;
  const slides = useMemo(
    () => Array.from({ length: Math.ceil(MIN_SLIDES / total) }, () => members).flat(),
    [members, total]
  );
  const count = slides.length;

  const stageRef = useRef(null);
  const drag = useRef({ startX: null, moved: false });
  const [index, setIndex] = useState(headIndex);
  const [announcement, setAnnouncement] = useState('');
  const [inView, setInView] = useState(false);
  const [held, setHeld] = useState(false); // being dragged
  const [onLinks, setOnLinks] = useState(false); // mouse on the social icons: don't slide them away
  const [focused, setFocused] = useState(false); // by keyboard
  const reach = total < 5 ? 1 : 2;

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.intersectionRatio >= 0.5);
      if (!entry.isIntersecting) setIndex(headIndex);
    }, { threshold: [0, 0.5] });
    observer.observe(stageRef.current);
    return () => observer.disconnect();
  }, [headIndex]);

  const move = (step) => {
    const next = (index + step + count) % count;
    setIndex(next);
    setAnnouncement(`${slides[next].name}, ${slides[next].designation}`);
  };

  // Takes the shorter way round to that member
  const goTo = (memberIndex) => {
    let step = memberIndex - (index % total);
    if (step > total / 2) step -= total;
    if (step < -total / 2) step += total;
    if (step) move(step);
  };

  const onPointerDown = (e) => {
    setHeld(true);
    if (e.button === 0) drag.current = { startX: e.clientX, moved: false };
  };
  const onPointerMove = (e) => {
    const { startX, moved } = drag.current;
    if (startX === null) return;
    const distance = e.clientX - startX;
    if (!moved && Math.abs(distance) < DRAG_START) return;
    if (!moved) {
      drag.current.moved = true;
      stageRef.current.setPointerCapture(e.pointerId);
      stageRef.current.dataset.dragging = '';
    }
    stageRef.current.style.setProperty('--drag', `${distance}px`);
  };
  const endDrag = (e) => {
    setHeld(false);
    const { startX, moved } = drag.current;
    drag.current.startX = null; // `moved` stays set, so the click that follows is ignored
    if (startX === null || !moved) return;
    delete stageRef.current.dataset.dragging;
    stageRef.current.style.removeProperty('--drag');
    const distance = e.type === 'pointercancel' ? 0 : e.clientX - startX;
    if (Math.abs(distance) > 50) {
      const steps = Math.min(2, Math.max(1, Math.round(Math.abs(distance) / stageRef.current.querySelector('.tm-slide').offsetWidth)));
      move(distance < 0 ? steps : -steps);
    }
  };

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label={department}
      onPointerOver={(e) => setOnLinks(e.pointerType === 'mouse' && Boolean(e.target.closest('.tm-links')))}
      onPointerLeave={() => {
        setOnLinks(false);
        setHeld(false);
      }}
      onFocus={(e) => setFocused(e.target.matches(':focus-visible'))}
      onBlur={() => setFocused(false)}
    >
      <div
        ref={stageRef}
        className="tm-slider"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDragStart={(e) => e.preventDefault()}
        onClickCapture={(e) => {
          if (!drag.current.moved) return;
          drag.current.moved = false;
          e.preventDefault();
          e.stopPropagation();
        }}
      >
        {slides.map((member, i) => {
          let d = (i - index + count) % count;
          if (d > count / 2) d -= count;
          return (
            <div
              key={i}
              className="tm-slide"
              {...hoverLight}
              data-centre={d === 0 || undefined}
              data-outer={Math.abs(d) > 1 || undefined}
              style={slideStyle(d, reach)}
              onClick={d === 0 ? undefined : () => move(d)}
            >
              <div inert={d !== 0}>
                {Math.abs(d) <= reach + SPARE && <CoreCard member={member} />}
              </div>
            </div>
          );
        })}
      </div>
      <div className="tm-lines">
        {members.map((member, i) => (
          <button
            key={member.id}
            type="button"
            aria-label={`Show ${member.name}`}
            aria-current={i === index % total}
            onClick={() => goTo(i)}
          >
            {/* The line fills up while the card is shown; when it is full, the next one comes in */}
            {i === index % total && (
              <span
                key={index}
                style={{
                  animationDuration: `${i === headIndex ? HEAD_HOLD : HOLD}s`,
                  animationPlayState: inView && !held && !onLinks && !focused ? 'running' : 'paused',
                }}
                onAnimationEnd={() => setIndex((index + 1) % count)}
              />
            )}
          </button>
        ))}
      </div>
      <div className="sr-only" aria-live="polite">{announcement}</div>
    </div>
  );
}

export default function DepartmentCarousel({ dept }) {
  const { ordered, headIndex } = useMemo(() => arrange(dept.members), [dept.members]);
  const sectionRef = useRef(null);
  const [near, setNear] = useState(false);

  // Built shortly before it scrolls into view, so the page opens quickly
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      startTransition(() => setNear(true)); // in small steps, so scrolling stays smooth
      observer.disconnect();
    }, { rootMargin: '900px 0px' });
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="tm-dept">
      <h3 className="tm-dept__title">{dept.department}</h3>
      {near
        ? <Slider department={dept.department} members={ordered} headIndex={headIndex} />
        : <div className="tm-slider tm-slider--waiting" />}
    </section>
  );
}
