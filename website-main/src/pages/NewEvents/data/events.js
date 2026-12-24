import allEvents from '../../eventsData';
import { parseEventDate } from '../../../utils/eventSortUtils';
import { posterRatios } from './posterRatios';
import { previousEvents } from './previousEvents';

const DEFAULT_RATIO = 0.707;

// The two lists overlap; anything missing from previousEvents is taken from eventsData
const known = new Set(previousEvents.map((event) => event.id));
const missing = allEvents
  .filter((event) => !known.has(event.id))
  .map((event) => ({ ...event, date: `${event.date} ${event.year}` }));

/** Every event, newest first. */
export const events = [...previousEvents, ...missing]
  .map((event) => ({ ...event, year: event.date.slice(-4) }))
  .sort((a, b) => parseEventDate(b.date.slice(0, -5), b.year) - parseEventDate(a.date.slice(0, -5), a.year) || b.id - a.id);

export const years = [...new Set(events.map((event) => event.year))];

const byId = new Map(events.map((event) => [event.id, event]));
const registration = new Map(allEvents.map((event) => [event.id, event.registrationUrl?.trim()]));

export const registrationUrl = (event) => {
  const url = registration.get(event.id);
  return url && url !== '#' ? url : undefined;
};

export { thumbSrc, viewSrc } from './posterSrc';
export const ratioOf = (event) => posterRatios[event.image ?? event.src] ?? DEFAULT_RATIO;

/** The moving posters at the top. `glow` is the poster's main colour. */
export const heroEvents = [
  { id: 108, poster: '/Events/hero/brandit.webp', glow: '#2f8f7d' },
  { id: 107, poster: '/Events/hero/techrace.webp', glow: '#b3161c' },
  { id: 106, poster: '/Events/hero/odyssey.webp', glow: '#7b45e0' },
  { id: 101, poster: '/Events/hero/dealroom.webp', glow: '#2b8fd0' },
  { id: 100, poster: '/Events/hero/swara.webp', glow: '#b98a2c' },
].map((item) => ({ ...item, ...byId.get(item.id) }));
