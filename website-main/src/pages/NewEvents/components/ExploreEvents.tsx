import { useState } from 'react';
import GalleryFilters from '../../../components/gallery/GalleryFilters';
import { events, years } from '../data/events';
import EventCard from './EventCard';

const TABS = years.map((year) => ({ key: year, label: year }));

type Props = { onOpen: (list: typeof events, index: number, scope: string) => void };

export default function ExploreEvents({ onOpen }: Props) {
  const [year, setYear] = useState(years[0]);
  const shown = events.filter((event) => event.year === year);

  return (
    <section id="explore-events" className="ev-section" aria-labelledby="explore-heading">
      <h2 id="explore-heading" className="ev-heading">Explore Events</h2>
      <GalleryFilters categories={TABS} active={year} onChange={setYear} label="Choose a year" />
      <div key={year} className="ev-grid">
        {shown.map((event, i) => (
          <EventCard key={event.id} event={event} scope="grid" index={i} onOpen={() => onOpen(shown, i, 'grid')} />
        ))}
      </div>
    </section>
  );
}
