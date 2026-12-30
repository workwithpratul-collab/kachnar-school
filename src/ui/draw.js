// A child draws the school in crayon on a blank page. The lines lie where the paper will stand up.

const W = 1024;
const H = 768;
/** @type {(x: number, y: number) => [number, number]} page place to canvas place */
const at = (x, y) => [((x + 5) / 10) * W, H - ((y + 3) / 7.5) * H];

/** @param {number} cx @param {number} cy @param {number} r @param {number} a @param {number} b @param {number} [n] */
const arc = (cx, cy, r, a, b, n = 18) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = ((a + ((b - a) * i) / n) * Math.PI) / 180;
    return [cx + r * Math.cos(t), cy + r * Math.sin(t)];
  });
/** @param {number} cx @param {number} cy @param {number} r */
const scribble = (cx, cy, r) =>
  Array.from({ length: 90 }, (_, i) => {
    const t = i * 0.62;
    const q = r * (0.72 + 0.28 * Math.sin(i * 1.7));
    return [cx + q * Math.cos(t), cy + q * 0.78 * Math.sin(t)];
  });

/** @type {[string, number[][]][]} colour, points */
const LINES = [
  ["#c8402f", [[-2.5, 0.9], [-2.5, 2.9], [-0.95, 2.9]]],
  ["#c8402f", [[-2.62, 2.85], [-2.3, 3.25], [-0.6, 3.25]]],
  ["#1f5c8f", [[-0.82, 0.55], [-0.82, 2.68], [-1, 2.78], [-0.45, 3.08], [-0.42, 3.5], ...arc(0, 3.5, 0.42, 180, 0), [0.45, 3.08], [1, 2.78], [0.82, 2.68], [0.82, 0.55]]],
  ["#c8402f", [[0.95, 2.9], [2.5, 2.9], [2.5, 0.9]]],
  ["#c8402f", [[0.6, 3.25], [2.3, 3.25], [2.62, 2.85]]],
  ["#e39a16", arc(0, 2.47, 0.25, 90, 460)],
  ["#25302f", [[0.1, 2.6], [0, 2.47], [-0.12, 2.52]]],
  ["#e39a16", [[-0.15, 3.25], [-0.09, 3.5], [0.09, 3.5], [0.15, 3.25], [-0.15, 3.25]]],
  ["#1f5c8f", [[-0.36, 0.55], [-0.36, 1.3], ...arc(0, 1.3, 0.36, 180, 0), [0.36, 0.55]]],
  ...[-2.1, -1.48, 1.1, 1.72].map((x) => /** @type {[string, number[][]]} */ (["#1f5c8f", [[x, 2.1], [x + 0.34, 2.1], [x + 0.34, 2.56], [x, 2.56], [x, 2.1]]])),
  ...[-2.3, -1.68, 1.02, 1.66].map((x) => /** @type {[string, number[][]]} */ (["#7d4f31", [[x, 0.9], [x, 1.5], ...arc(x + 0.22, 1.5, 0.22, 180, 0, 8), [x + 0.44, 0.9]]])),
  ["#7d4f31", [[-3.15, -0.15], [-3.1, 1.2]]],
  ["#3f9a4a", scribble(-3.1, 1.95, 1)],
  ["#7d4f31", [[3.25, 0.2], [3.25, 1.4]]],
  ["#3f9a4a", scribble(3.25, 2, 0.86)],
  ["#25302f", [[1.62, 0.6], [1.62, 3.2]]],
  ["#ee8426", [[1.64, 3.08], [2.3, 3.08]]],
  ["#138a3e", [[1.64, 2.7], [2.3, 2.7]]],
  ["#c8402f", [[-1.09, -1.05], [-1.09, 0], [-0.75, 0], [-0.75, -1.05]]],
  ["#c8402f", [[0.75, -1.05], [0.75, 0], [1.09, 0], [1.09, -1.05]]],
  ["#3f9a4a", Array.from({ length: 30 }, (_, i) => [-4.2 + i * 0.105, -0.55 + 0.13 * Math.abs(Math.sin(i * 0.8))])],
  ["#3f9a4a", Array.from({ length: 30 }, (_, i) => [1.2 + i * 0.105, -0.55 + 0.13 * Math.abs(Math.sin(i * 0.8))])],
];

export function crayon() {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = /** @type {CanvasRenderingContext2D} */ (c.getContext("2d"));
  let seed = 5;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  /** @type {{c:string, x:number, y:number}[]} */
  const dots = [];
  for (const [color, pts] of LINES) {
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = at(pts[i - 1][0], pts[i - 1][1]);
      const [x1, y1] = at(pts[i][0], pts[i][1]);
      const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 2.2));
      for (let k = 0; k < n; k++)
        dots.push({ c: color, x: x0 + ((x1 - x0) * k) / n + (rnd() - 0.5) * 1.6, y: y0 + ((y1 - y0) * k) / n + (rnd() - 0.5) * 1.6 });
    }
  }
  let done = 0;
  return {
    canvas: c,
    /** Draws on to share t of the picture. @param {number} t @returns {boolean} whether anything was added */
    to(t) {
      const end = Math.min(dots.length, Math.round(dots.length * t));
      if (end <= done) return false;
      for (; done < end; done++) {
        const d = dots[done];
        g.fillStyle = d.c;
        // wax catches on the paper in grains
        for (let k = 0; k < 11; k++) {
          g.globalAlpha = 0.25 + rnd() * 0.6;
          const a = rnd() * 6.283;
          const r = Math.sqrt(rnd()) * 4.4;
          g.fillRect(d.x + Math.cos(a) * r, d.y + Math.sin(a) * r, 1.5, 1.5);
        }
      }
      return true;
    },
  };
}
