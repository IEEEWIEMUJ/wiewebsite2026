import { lazy } from 'react';

const loaders = {
  Events: () => import('../pages/NewEvents/App'),
  Team: () => import('../pages/Team'),
  About: () => import('../pages/About'),
  Gallery: () => import('../pages/Gallery'),
  Blog: () => import('../pages/Blog'),
};

export const Events = lazy(loaders.Events);
export const Team = lazy(loaders.Team);
export const About = lazy(loaders.About);
export const Gallery = lazy(loaders.Gallery);
export const Blog = lazy(loaders.Blog);

// Fetch the other pages once the first one has settled, so navigation stays instant.
export const prefetchPages = () => Object.values(loaders).forEach((load) => load().catch(() => {}));
