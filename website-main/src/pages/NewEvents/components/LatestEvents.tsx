import { useLayoutEffect, useRef } from 'react';
import { events, registrationUrl } from '../data/events';
import EventCard from './EventCard';

// Newest in the middle, then outwards
const latest = [4, 2, 0, 1, 3].map((rank) => events[rank]);

type Props = { onOpen: (list: typeof events, index: number, scope: string) => void };

export default function LatestEvents({ onOpen }: Props) {
  const rowRef = useRef<HTMLDivElement>(null);
  const registerUrl = registrationUrl(events[0]);

  // On phones the row scrolls sideways and opens on the newest event
  useLayoutEffect(() => {
    const row = rowRef.current!;
    row.scrollLeft = (row.scrollWidth - row.clientWidth) / 2;
  }, []);

  return (
    <section className="ev-section" aria-labelledby="latest-heading">
      <h2 id="latest-heading" className="ev-heading">Latest Events</h2>
      <div ref={rowRef} className="ev-latest">
        {latest.map((event, i) => (
          <div key={event.id} className={i === 2 ? 'ev-latest__newest' : undefined}>
            <EventCard event={event} scope="latest" index={i} onOpen={() => onOpen(latest, i, 'latest')} />
            {i === 2 && registerUrl && (
              <a className="main-button" href={registerUrl} target="_blank" rel="noopener noreferrer">Register</a>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
