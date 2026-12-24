const GAP = 18;
const MAX_ADJUST = 0.05; // how far a photo's height may shift to line columns up

const columnsFor = (width) => {
  if (window.innerWidth <= 640) return 2;
  const [most, narrowest] = window.innerWidth <= 1000 ? [3, 220] : [4, 260];
  return Math.min(most, Math.max(2, Math.floor((width + GAP) / (narrowest + GAP))));
};

/**
 * Places photos in columns, with featured ones two columns wide.
 * A featured photo waits until two neighbouring columns are almost level; the photos above it
 * then share out the small difference, so nothing is left blank and nothing is visibly cropped.
 * `photos` is [{ id, ratio, featured }]. Returns { boxes: Map(id -> { left, top, width, height, wide }), height }.
 */
export function layoutPhotos(photos, width) {
  const count = columnsFor(width);
  const gap = count === 2 ? 12 : GAP;
  const columnWidth = (width - gap * (count - 1)) / count;
  const boxes = new Map();
  // `run` holds the photos since the last wide one: those still free to move
  const columns = Array.from({ length: count }, () => ({ bottom: 0, start: 0, run: [] }));
  const waiting = [];

  const placeSingle = (photo) => {
    const column = columns.reduce((a, b) => (b.bottom < a.bottom - 1 ? b : a));
    const box = {
      left: columns.indexOf(column) * (columnWidth + gap),
      top: column.bottom,
      width: columnWidth,
      height: columnWidth / photo.ratio,
      wide: false,
    };
    boxes.set(photo.id, box);
    column.run.push(box);
    column.bottom += box.height + gap;
  };

  const photoHeight = (column) => column.run.reduce((sum, box) => sum + box.height, 0);

  // The column's photos grow or shrink together until it ends at `bottom`
  const levelTo = (column, bottom) => {
    const height = photoHeight(column);
    if (!height) return;
    const scale = (height + bottom - column.bottom) / height;
    let top = column.start;
    column.run.forEach((box) => {
      box.top = top;
      box.height *= scale;
      top += box.height + gap;
    });
  };

  const placeWide = (photo) => {
    let best = null;
    for (let i = 0; i < count - 1; i++) {
      const [a, b] = [columns[i], columns[i + 1]];
      const [heightA, heightB] = [photoHeight(a), photoHeight(b)];
      const difference = Math.abs(a.bottom - b.bottom);
      const total = heightA + heightB;
      if (difference > 0.5 && (!total || difference / total > MAX_ADJUST)) continue;
      // Each column moves in proportion to how many photos it has to share the change
      const bottom = total ? a.bottom + (b.bottom - a.bottom) * (heightA / total) : a.bottom;
      if (!best || bottom < best.bottom - 1) best = { i, bottom };
    }
    if (!best) return false;

    const pair = [columns[best.i], columns[best.i + 1]];
    pair.forEach((column) => levelTo(column, best.bottom));
    const box = {
      left: best.i * (columnWidth + gap),
      top: best.bottom,
      width: columnWidth * 2 + gap,
      height: (columnWidth * 2 + gap) / photo.ratio,
      wide: true,
    };
    boxes.set(photo.id, box);
    pair.forEach((column) => {
      column.bottom = box.top + box.height + gap;
      column.start = column.bottom;
      column.run = [];
    });
    return true;
  };

  // Every filter opens with a wide photo, when it has one
  const cover = photos.find((photo) => photo.featured);
  if (cover) placeWide(cover);

  photos.forEach((photo) => {
    if (photo === cover) return;
    if (photo.featured) waiting.push(photo);
    else placeSingle(photo);
    if (waiting.length && placeWide(waiting[0])) waiting.shift();
  });
  // No level spot came up for these, so they stay normal size
  waiting.forEach((photo) => {
    if (!placeWide(photo)) placeSingle(photo);
  });

  return { boxes, height: Math.max(...columns.map((c) => c.bottom)) - gap };
}
