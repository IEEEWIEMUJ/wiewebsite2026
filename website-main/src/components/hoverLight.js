/** Spread onto a card: tells its CSS where the mouse is, from 0 to 1 across (--mx) and down (--my). */
export const hoverLight = {
  onPointerMove: (e) => {
    if (e.pointerType !== 'mouse') return;
    const card = e.currentTarget;
    const box = card.getBoundingClientRect();
    card.style.setProperty('--mx', ((e.clientX - box.left) / box.width).toFixed(3));
    card.style.setProperty('--my', ((e.clientY - box.top) / box.height).toFixed(3));
  },
  onPointerLeave: (e) => {
    e.currentTarget.style.removeProperty('--mx');
    e.currentTarget.style.removeProperty('--my');
  },
};
