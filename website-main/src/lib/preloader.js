// The preloader itself lives in /preloader and is part of index.html.
// It covers only the first page of a visit, so it is missing here the rest of the time.
const { preloader } = window;

/** Resolves when the page may start: the preloader is on screen, or isn't playing. */
export const preloaderShown = preloader ? preloader.canStart : Promise.resolve();

/** Resolves when the preloader starts to lift, or at once when it isn't playing. */
export const preloaderOpening = preloader ? preloader.opening : Promise.resolve();

/** Tells the preloader that the page is on screen behind it. */
export const pageReady = () => preloader?.ready();
