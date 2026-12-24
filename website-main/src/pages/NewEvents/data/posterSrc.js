// Small copies for the cards, screen-sized ones for the full-screen viewer
export const thumbSrc = (src) => src.replace(/^\/Events\/(.+)\.\w+$/, '/Events/thumbs/$1.webp');
export const viewSrc = (src) => src.replace(/^\/Events\/(.+)\.\w+$/, '/Events/view/$1.webp');
