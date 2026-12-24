import { useCallback, useState } from 'react';
import GalleryLightbox from '../../components/gallery/GalleryLightbox';
import ExploreEvents from './components/ExploreEvents';
import Hero from './components/Hero';
import LatestEvents from './components/LatestEvents';
import { events, heroEvents, ratioOf, thumbSrc, viewSrc } from './data/events';
import '../../components/mainButton.css';
import './EventPage.css';

type EventList = typeof events;
type Viewer = { list: EventList; index: number; scope: string };

export default function App() {
  const [viewer, setViewer] = useState<Viewer | null>(null);

  const open = useCallback((list: EventList, index: number, scope: string) => setViewer({ list, index, scope }), []);
  const close = useCallback(() => setViewer(null), []);
  const setIndex = useCallback((index: number) => setViewer((v) => v && { ...v, index }), []);
  const scope = viewer?.scope;
  const getPoster = useCallback(
    (id: number) => document.querySelector(`[data-poster="${scope}-${id}"]`),
    [scope]
  );

  return (
    <div className="event-page">
      <Hero paused={viewer !== null} onOpen={(index) => open(heroEvents, index, 'hero')} />
      <LatestEvents onOpen={open} />
      <ExploreEvents onOpen={open} />

      {viewer && (
        <GalleryLightbox
          photos={viewer.list.map((e) => ({ id: e.id, src: e.image, caption: e.title, description: e.date }))}
          index={viewer.index}
          onIndexChange={setIndex}
          onClose={close}
          getCard={getPoster}
          thumbSrc={thumbSrc}
          viewSrc={viewSrc}
          ratioOf={ratioOf}
        />
      )}
    </div>
  );
}
