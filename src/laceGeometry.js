// A ribbon follows the same center curve as its print, with its width projected through a twist.
export function makeLaceRibbon(start, controlA, controlB, end, twistDegrees, count = 40) {
  const left = [], right = [], faces = [];
  for (let i = 0; i <= count; i++) {
    const t = i / count, u = 1 - t;
    const x = u ** 3 * start.x + 3 * u * u * t * controlA.x + 3 * u * t * t * controlB.x + t ** 3 * end.x;
    const y = u ** 3 * start.y + 3 * u * u * t * controlA.y + 3 * u * t * t * controlB.y + t ** 3 * end.y;
    const dx = 3 * u * u * (controlA.x - start.x) + 6 * u * t * (controlB.x - controlA.x) + 3 * t * t * (end.x - controlB.x);
    const dy = 3 * u * u * (controlA.y - start.y) + 6 * u * t * (controlB.y - controlA.y) + 3 * t * t * (end.y - controlB.y);
    const length = Math.hypot(dx, dy) || 1;
    const angle = twistDegrees * Math.PI / 180 * (t * t * (3 - 2 * t));
    const face = Math.cos(angle);
    // Retain the thickness of the woven fabric when the ribbon turns edge-on.
    const halfWidth = 1 + 9.5 * Math.abs(face);
    left.push([x - dy / length * halfWidth, y + dx / length * halfWidth]);
    right.push([x + dy / length * halfWidth, y - dx / length * halfWidth]);
    faces.push({ face, glint: Math.sin(angle) });
  }
  const point = p => `${p[0].toFixed(3)},${p[1].toFixed(3)}`;
  const outline = `M${left.map(point).join(' L')} L${right.slice().reverse().map(point).join(' L')} Z`;
  const segments = Array.from({ length: count }, (_, i) => {
    const { face, glint } = faces[i];
    const lightness = face >= 0 ? 43 + Math.abs(face) * 8 + glint * 4 : 33 + Math.abs(face) * 8;
    return { points: [left[i], left[i + 1], right[i + 1], right[i]].map(point).join(' '), fill: `hsl(23 76% ${lightness.toFixed(2)}%)` };
  });
  const leftEdge = `M${left.map(point).join(' L')}`;
  const rightEdge = `M${right.map(point).join(' L')}`;
  return { outline, segments, leftEdge, rightEdge };
}
