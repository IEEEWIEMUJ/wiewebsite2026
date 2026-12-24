import type { CSSProperties } from 'react';
import { hoverLight } from '../../../components/hoverLight';
import { blurOf } from '../../../data/eventsBlur';
import { ratioOf, thumbSrc } from '../data/events';

const FRAME = 5 / 7;

type Props = {
  event: { id: number; title: string; image: string; date: string };
  scope: string;
  index: number;
  onOpen: () => void;
};

export default function EventCard({ event, scope, index, onOpen }: Props) {
  const thumb = thumbSrc(event.image);
  // Square and wide posters are shown whole, over a blurred copy of themselves
  const fits = Math.abs(ratioOf(event) / FRAME - 1) < 0.07;
  return (
    <button
      type="button"
      className="ev-card"
      style={{ '--delay': `${Math.min(index, 11) * 40}ms` } as CSSProperties}
      aria-label={`Open ${event.title}, ${event.date}`}
      onClick={onOpen}
      {...hoverLight}
    >
      <span className="ev-card__poster" data-poster={`${scope}-${event.id}`} style={{ backgroundImage: blurOf(event.image) }}>
        {!fits && <img className="ev-card__backdrop" src={thumb} alt="" loading="lazy" />}
        <img className={fits ? undefined : 'is-whole'} src={thumb} alt="" loading="lazy" decoding="async" draggable="false" />
        <span className="ev-card__light" />
      </span>
      <span className="ev-card__title">{event.title}</span>
      <span className="ev-card__date">{event.date}</span>
    </button>
  );
}
