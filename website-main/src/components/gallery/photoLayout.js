const GAP = 18;
const MAX_ADJUST = 0.05; // how far a photo's height may shift to line columns up
const MAX_END_ADJUST = 0.12; // a little more is allowed to give the grid a straight bottom edge
const LAST_PHOTOS = 7; // how many closing photos may swap columns for that edge

const columnsFor = (width) => {
  if (window.innerWidth <= 640) return 2;
  const [most, narrowest] = window.innerWidth <= 1000 ? [3, 220] : [4, 260];
  return Math.min(most, Math.max(2, Math.floor((width + GAP) / (narrowest + GAP))));
};

/**
 * Lays the photos out. When the bottom edge can't be made straight, it tries again with some
 * of the wide photos at normal size, then with one column fewer, and keeps the first version
 * that works (or the closest).
 */
export function layoutPhotos(photos, width) {
  const wideIds = photos.filter((photo) => photo.featured).map((photo) => photo.id).slice(-4);
  // Every way of shrinking some of the last four wide photos, fewest first
  const versions = Array.from({ length: 2 ** wideIds.length }, (_, bits) => wideIds.filter((_, i) => bits & (1 << i)))
    .sort((a, b) => a.length - b.length);
  const most = columnsFor(width);
  let best = null;
  for (const count of most > 3 ? [most, most - 1] : [most]) {
    for (const shrunk of versions) {
      const version = photos.map((photo) => (shrunk.includes(photo.id) ? { ...photo, featured: false } : photo));
      if (shrunk.length && !version.some((photo) => photo.featured)) continue; // keep a wide opener
      const result = arrange(version, width, count);
      if (!best || result.stretch < best.stretch) best = result;
      if (best.stretch <= MAX_END_ADJUST) return best;
    }
  }
  return best;
}

/**
 * Places photos in columns, with featured ones two columns wide.
 * A featured photo waits until two neighbouring columns are almost level; the photos above it
 * then share out the small difference, so nothing is left blank and nothing is visibly cropped.
 * The last photos are shared out the same way, so the grid ends in a straight line.
 * `photos` is [{ id, ratio, featured }]. Returns { boxes: Map(id -> { left, top, width, height, wide }), height, stretch }.
 */
function arrange(photos, width, count) {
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

  // Straightens the bottom edge: tries the closing photos in every column, keeps the most even
  // split, and lets each column grow or shrink the last bit. Returns the largest change needed.
  const finish = () => {
    const loose = columns.flatMap((column) => column.run).sort((a, b) => a.top - b.top).slice(-LAST_PHOTOS);
    const fixed = columns.map((column) => column.run.filter((box) => !loose.includes(box)));
    const heights = fixed.map((run) => run.reduce((sum, box) => sum + box.height, 0));
    const bottoms = columns.map((column, i) => column.start + heights[i] + fixed[i].length * gap);

    let best = null;
    const chosen = [];
    const score = () => {
      // The edge that asks the same relative change of the column furthest above and furthest below
      let edge = bottoms.reduce((sum, bottom) => sum + bottom, 0) / count;
      const rigid = heights.findIndex((height) => height < 1); // under a wide photo, nothing to stretch
      if (rigid >= 0) edge = bottoms[rigid];
      const change = Math.max(...bottoms.map((bottom, i) => {
        const difference = Math.abs(edge - bottom);
        if (difference < 0.5) return 0;
        return heights[i] < 1 ? Infinity : difference / heights[i];
      }));
      if (!best || change < best.change) best = { change, edge, split: [...chosen] };
    };
    const tryFrom = (index) => {
      if (index === loose.length) {
        score();
        return;
      }
      const { height } = loose[index];
      for (let i = 0; i < count; i++) {
        heights[i] += height;
        bottoms[i] += height + gap;
        chosen[index] = i;
        tryFrom(index + 1);
        heights[i] -= height;
        bottoms[i] -= height + gap;
      }
    };
    tryFrom(0);

    if (!Number.isFinite(best.change)) return best.change;
    const limit = Math.min(best.change, MAX_END_ADJUST);
    columns.forEach((column, i) => {
      column.run = [...fixed[i], ...loose.filter((_, k) => best.split[k] === i)];
      column.run.forEach((box) => { box.left = i * (columnWidth + gap); });
      const height = photoHeight(column);
      column.bottom = column.start + height + column.run.length * gap;
      const move = Math.max(-limit * height, Math.min(limit * height, best.edge - column.bottom));
      levelTo(column, column.bottom + move);
      column.bottom += move;
    });
    return best.change;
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

  const stretch = finish();
  return { boxes, height: Math.max(...columns.map((c) => c.bottom)) - gap, stretch };
}
