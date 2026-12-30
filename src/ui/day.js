// The day: which stop the eye is at, what stands up, and where words lie on the paper.
import { World, STEP } from "../world/world.js";
import { clamp, lay, mix, smooth } from "../world/maths.js";
import { child, recall, remember } from "./dom.js";
import { band } from "../data/school.js";
import { crayon } from "./draw.js";
import { t } from "../words.js";

/** w: how much paper must fit across. z: what the eye rests on. eye: a child's height. up: where that lies on the screen, 0 is the middle.
 * @typedef {{w:number, h:number, x:number, z:number, eye:number}} View */
/** @type {Record<string, {wide:View, tall:View}>} */
const VIEWS = {
  0: { wide: { w: 9.4, h: 6.15, x: 0, z: 1.28, eye: 1.3 }, tall: { w: 5.7, h: 8, x: 0, z: 1.0, eye: 1.5 } },
  1: { wide: { w: 8.6, h: 7.15, x: 0.1, z: 1.58, eye: 1.5 }, tall: { w: 3.5, h: 7, x: 0.42, z: 1.4, eye: 1.7 } },
  2: { wide: { w: 9, h: 6.45, x: 0, z: 1.28, eye: 1.35 }, tall: { w: 5.15, h: 7, x: 0, z: 0.95, eye: 1.5 } },
  3: { wide: { w: 9, h: 6.45, x: 0, z: 1.43, eye: 1.75 }, tall: { w: 4.95, h: 7, x: 0, z: 1.25, eye: 1.8 } },
  "4a": { wide: { w: 9, h: 6.35, x: 0, z: 1.33, eye: 1.1 }, tall: { w: 4.6, h: 7, x: 0, z: 1.05, eye: 1.2 } },
  "4b": { wide: { w: 9, h: 7.15, x: 0, z: 1.68, eye: 1.6 }, tall: { w: 6.6, h: 7, x: 0, z: 1.2, eye: 1.7 } },
  "4c": { wide: { w: 9, h: 6.95, x: 0, z: 1.63, eye: 1.8 }, tall: { w: 5.1, h: 7, x: -0.3, z: 1.3, eye: 1.9 } },
  5: { wide: { w: 9, h: 6.05, x: 0, z: 1.23, eye: 1.8 }, tall: { w: 5.25, h: 7, x: 0.2, z: 0.85, eye: 2.2 } },
  6: { wide: { w: 9.4, h: 6.25, x: 0.2, z: 1.28, eye: 1.4 }, tall: { w: 5.5, h: 7, x: 1.15, z: 1.05, eye: 1.5 } },
  7: { wide: { w: 9, h: 6.35, x: 0, z: 1.33, eye: 1.5 }, tall: { w: 4.1, h: 7, x: 0, z: 1.0, eye: 1.7 } },
};
/** The light of each hour. */
const LIGHT = [
  [1.24, 1.2, 1.13],
  [1.22, 1.17, 1.1],
  [1.27, 1.21, 1.12],
  [1.2, 1.19, 1.15],
  [1.2, 1.19, 1.15],
  [1.3, 1.24, 1.12],
  [1.36, 1.14, 0.9],
  [1.32, 1.12, 0.92],
];
const N = 8;

/** @param {{base:string, still:boolean}} o */
export function startDay({ base, still }) {
  const root = document.documentElement;
  const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById("world"));
  const weak = innerWidth < 900 && (/** @type {any} */ (navigator).deviceMemory ?? 4) <= 3;
  const world = new World(canvas, { base, small: weak });
  const stops = /** @type {HTMLElement[]} */ ([...document.querySelectorAll("[data-stop]")]);
  const places = stops.map((s) =>
    /** @type {HTMLElement[]} */ ([...s.querySelectorAll("[data-at]")]).map((el) => ({ el, name: el.dataset.at ?? "", w: 0, h: 0 })),
  );
  /** Which scene stands at a stop. The workshop depends on the child. @param {number} i */
  const scene = (i) => (i === 4 ? `4${band(child.cls ?? 0)}` : String(i));
  /** @type {Record<string, import("../world/world.js").Pose>[]} */
  const pose = Array.from({ length: N }, () => ({}));

  const first = clamp(Number(/^#s([0-7])$/.exec(location.hash)?.[1] ?? 0), 0, N - 1);
  let at = first;
  let pos = first;
  let drag = 0;
  let speed = 0;
  const open = new Array(N).fill(0);
  let W = 1;
  let H = 1;
  let tall = false;
  let eyeUp = child.cls ?? 4;
  let gx = 0;
  let px = 0;
  let dirty = true;
  /** @type {Set<(now: number) => boolean>} */
  const moves = new Set();
  /** @type {((i: number) => void)[]} */
  const heard = [];

  // ---- the opening: a blank page, a drawing, then it stands up
  const seen = still || recall("kachnar-seen") === "1" || first !== 0;
  let intro = seen ? 1 : 0;
  let start = 0;
  const paper = seen ? null : crayon();
  if (paper) {
    world.pageOn = 1;
    world.rise = 0;
    world.draw(paper.canvas);
  } else root.classList.remove("wait");

  let quality = 1;
  /** Drawn in full while nothing moves, whatever the device. */
  let sharp = false;
  let idle = 0;
  let tries = 3;
  function size() {
    W = innerWidth;
    H = innerHeight;
    tall = W / H < 0.85;
    const r = Math.min(devicePixelRatio || 1, tall ? 2 : 1.75) * (sharp ? 1 : weak ? Math.min(0.75, quality) : quality);
    // never so coarse that it looks broken
    const dots = Math.max(0.75, r);
    world.size(Math.round(W * dots), Math.round(H * dots));
    for (const p of places.flat()) p.w = 0;
    dirty = true;
  }

  /** @param {number} i @returns {View} */
  const view = (i) => VIEWS[scene(clamp(Math.round(i), 0, N - 1))][tall ? "tall" : "wide"];
  function aim() {
    const i = clamp(Math.floor(pos), 0, N - 1);
    const j = Math.min(N - 1, i + 1);
    const f = smooth(pos - i);
    const a = view(i);
    const b = view(j);
    const m = (/** @type {keyof View} */ k) => mix(a[k], b[k], f);
    const tan = tall ? 0.27 : 0.2;
    const dist = Math.max(m("w") / 2 / (tan * (W / H)), m("h") / 2 / tan);
    const x = pos * STEP + m("x");
    // a taller child sees from higher up
    const child = m("eye") * (0.66 + (0.62 * eyeUp) / 14);
    const z = m("z");
    const lift = smooth(intro);
    if (lift < 1) {
      // straight above the page at first, then down to a child's eyes
      const from = Math.PI / 2 - 0.02;
      const to = Math.atan2(child - z, dist);
      const g = mix(from, to, lift);
      const d = mix(tall ? 9.4 / 2 / (tan * (W / H)) : 8.4 / 2 / tan, dist, lift);
      const c = [x, mix(1.55, 0.4, lift), mix(0, z, lift)];
      world.see([c[0], c[1] - d * Math.cos(g), c[2] + d * Math.sin(g)], /** @type {any} */ (c), tan);
    } else world.see([x + px * 0.55, 0.4 - dist, child], [x, 0.4, z], tan);
    const l = clamp(pos, 0, N - 1);
    const n = Math.floor(l);
    world.day = LIGHT[n].map((v, k) => mix(v, LIGHT[Math.min(N - 1, n + 1)][k], l - n));
  }

  function words() {
    stops.forEach((s, i) => {
      const near = Math.abs(pos - i) < 0.75;
      const up = near && open[i] > 0.93 && intro >= 1;
      s.classList.toggle("is-up", up);
      if (!near) return;
      const id = scene(i);
      for (const p of places[i]) {
        const q = up ? world.place(id, i, p.name, W, H) : null;
        if (!q) {
          p.el.classList.add("off");
          continue;
        }
        const kind = /** @type {HTMLElement|null} */ (p.el.closest("[data-kind]"));
        p.el.classList.toggle("off", Boolean(kind?.hidden));
        if (!p.w) {
          p.w = Math.max(8, Math.round(Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1])));
          p.h = Math.max(8, Math.round(Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1])));
          p.el.style.width = `${p.w}px`;
          p.el.style.height = `${p.h}px`;
          p.el.style.setProperty("--u", `${p.h / 100}px`);
          p.el.style.setProperty("--v", `${p.w / 100}px`);
        }
        p.el.style.transform = lay(p.w, p.h, q);
      }
    });
  }

  let then = 0;
  /** @type {number[]} */
  const times = [];
  /** @param {number} now */
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - then) / 1000 || 0.016);
    const real = now - then;
    then = now;
    if (document.hidden) return;
    let busy = dirty;
    if (intro < 1) {
      busy = true;
      start ||= now;
      const drawn = clamp((now - start) / 2300);
      if (paper?.to(smooth(drawn) * 0.98 + 0.02)) world.draw(paper.canvas);
      if (drawn >= 1 && world.has("0")) {
        intro = Math.min(1, intro + dt / 2.5);
        world.bloom = clamp(intro * 4.4);
        world.pageOn = 1 - clamp(intro * 3 - 1.4);
        world.rise = clamp((intro - 0.16) / 0.6);
        if (intro >= 1) shown();
      }
    }
    // towards the stop, like a page being pulled by hand
    const goal = at + drag;
    if (Math.abs(goal - pos) > 0.0004 || Math.abs(speed) > 0.0004) {
      if (still) pos = goal;
      else {
        const k = drag ? 260 : 30;
        const n = Math.ceil(dt / 0.017);
        for (let i = 0; i < n; i++) {
          speed += (((goal - pos) * k - speed * 2 * Math.sqrt(k)) * dt) / n;
          pos += (speed * dt) / n;
        }
      }
      busy = true;
    } else if (pos !== goal) {
      pos = goal;
      speed = 0;
      busy = true;
    }
    for (let i = 0; i < N; i++) {
      const want = i === 0 && intro < 1 ? clamp((intro - 0.2) / 0.8) : Math.abs(pos - i) < 0.62 && world.has(scene(i)) ? 1 : 0;
      if (i === 0 && intro < 1) {
        open[0] = Math.max(0.0011, want);
        continue;
      }
      if (open[i] !== want) {
        open[i] = still ? want : want > open[i] ? Math.min(1, open[i] + dt / 1.15) : Math.max(0, open[i] - dt / 0.7);
        busy = true;
      }
    }
    if (Math.abs(gx - px) > 0.002) {
      px += (gx - px) * Math.min(1, dt * 5);
      busy = true;
    }
    const e = child.cls ?? 4;
    if (Math.abs(e - eyeUp) > 0.01) {
      eyeUp = still ? e : eyeUp + (e - eyeUp) * Math.min(1, dt * 3);
      busy = true;
    }
    for (const m of moves) {
      busy = true;
      if (m(now)) moves.delete(m);
    }
    if (busy) {
      idle = 0;
      if (sharp) {
        sharp = false;
        size();
      }
    } else if (!sharp && (quality < 1 || weak) && ++idle > 9) {
      sharp = true;
      size();
    } else return;
    dirty = false;
    aim();
    const list = [];
    for (let i = 0; i < N; i++)
      if (Math.abs(pos - i) < 1.25 && open[i] > 0.001 && world.has(scene(i))) list.push({ id: scene(i), i, open: open[i], pose: pose[i] });
    world.render(list);
    words();
    // a machine that cannot keep up gets fewer dots, then no soft focus
    if (sharp || real <= 0 || real > 3000) return;
    times.push(real);
    const mid = (/** @type {number} */ n) => (times.length < n ? 0 : (times.slice(-n).sort((a, b) => a - b)[n >> 1] ?? 0));
    const crawl = mid(5) > 110;
    if ((crawl || mid(25) > 38) && quality > 0.45) {
      const soft = world.soft;
      world.soft = 0;
      if (crawl || !soft) quality = Math.max(0.4, quality - (crawl ? 0.4 : 0.2));
      size();
      times.length = 0;
    }
    if (times.length > 60) times.splice(0, 30);
  }
  function shown() {
    intro = 1;
    world.bloom = 1;
    world.pageOn = 0;
    world.rise = 1;
    root.classList.remove("wait");
    remember("kachnar-seen", "1");
    dirty = true;
  }
  /** Any touch, key or scroll skips the drawing. */
  function hurry() {
    if (intro >= 1) return false;
    if (!world.has("0")) return true;
    open[0] = Math.max(open[0], 0.2);
    shown();
    return true;
  }

  /** @param {number} i @param {{push?:boolean}} [o] */
  function go(i, { push = true } = {}) {
    const to = clamp(i, 0, N - 1);
    hurry();
    if (to === at) return;
    at = to;
    // one bad moment while loading should not blur the whole day
    if (quality < 1 && tries-- > 0) {
      quality = Math.min(1, quality + 0.3);
      times.length = 0;
      size();
    }
    dirty = true;
    world.load(scene(at)).catch(() => root.classList.add("late"));
    if (push) history.pushState(null, "", `#s${at}`);
    tell();
  }
  function tell() {
    stops.forEach((s, i) => {
      s.inert = i !== at;
      s.classList.toggle("is-here", i === at);
    });
    for (const f of heard) f(at);
    setTimeout(() => {
      for (const k of [at + 1, at - 1]) if (k >= 0 && k < N) world.load(scene(k)).catch(() => {});
    }, 500);
  }

  // ---- hands
  const free = (/** @type {EventTarget|null} */ e) => !(e instanceof Element && e.closest("dialog, input, select, button, a, form"));
  /** @type {{x:number, y:number, id:number, on:boolean}|null} */
  let hand = null;
  addEventListener("pointerdown", (e) => {
    if (e.button || document.querySelector("dialog[open]") || !free(e.target)) return;
    if (hurry()) return;
    hand = { x: e.clientX, y: e.clientY, id: e.pointerId, on: false };
  });
  addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse" && !hand && !still) gx = (e.clientX / W - 0.5) * 2;
    if (!hand || e.pointerId !== hand.id) return;
    const dx = e.clientX - hand.x;
    if (!hand.on && Math.abs(dx) > 9 && Math.abs(dx) > Math.abs(e.clientY - hand.y)) hand.on = true;
    if (hand.on) {
      const d = (-dx / W) * 0.9;
      drag = at + d < 0 || at + d > N - 1 ? d * 0.25 : d;
    }
  });
  const drop = () => {
    if (!hand) return;
    const d = drag;
    hand = null;
    drag = 0;
    dirty = true;
    if (Math.abs(d) > 0.13) go(at + Math.sign(d));
  };
  addEventListener("pointerup", drop);
  addEventListener("pointercancel", drop);
  let wheel = 0;
  let last = 0;
  addEventListener(
    "wheel",
    (e) => {
      if (document.querySelector("dialog[open]") || e.ctrlKey) return;
      if (hurry()) {
        last = e.timeStamp;
        return;
      }
      if (e.timeStamp - last < 850) return;
      wheel += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(wheel) > 50) {
        go(at + Math.sign(wheel));
        last = e.timeStamp;
        wheel = 0;
      }
    },
    { passive: true },
  );
  addEventListener("keydown", (e) => {
    if (document.querySelector("dialog[open]") || (e.target instanceof Element && e.target.closest("input, select"))) return;
    const step = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key];
    if (step) {
      e.preventDefault();
      if (!hurry()) go(at + step);
    } else if (e.key === "Home") go(0);
    else if (e.key === "End") go(N - 1);
    else if (e.key === "Escape" || e.key === " ") hurry();
  });
  addEventListener("popstate", () => go(Number(/^#s([0-7])$/.exec(location.hash)?.[1] ?? 0), { push: false }));
  addEventListener("resize", size);
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    location.reload();
  });

  size();
  world.bloom = seen ? 1 : 0;
  world
    .load(scene(first))
    .then(() => (dirty = true))
    .catch(() => {
      root.classList.remove("wait");
      root.classList.add("flat");
    });
  requestAnimationFrame(frame);

  return {
    go,
    /** @param {(i: number) => void} f */
    on(f) {
      heard.push(f);
      f(at);
    },
    ready: tell,
    get at() {
      return at;
    },
    pose,
    world,
    touch() {
      dirty = true;
      for (const p of places[at]) p.w = 0;
    },
    /** The child changed: the workshop may be another room now. */
    changed() {
      open[4] = Math.min(open[4], 0);
      world.load(scene(4)).catch(() => {});
      dirty = true;
    },
    /** Moves something over time. @param {number} ms @param {(t: number) => void} f @param {() => void} [end] */
    move(ms, f, end) {
      const s = performance.now();
      moves.add((now) => {
        const k = still ? 1 : clamp((now - s) / ms);
        f(k);
        if (k >= 1) end?.();
        return k >= 1;
      });
    },
    t,
  };
}
