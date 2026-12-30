// What a hand can do at each stop. The same buttons work with and without the 3D world.
import { AREAS, CLASSES, ROUTES, TIMES, band, before, findArea } from "../data/school.js";
import { LANG } from "../config.js";
import { t } from "../words.js";
import { $, $$, child, el } from "./dom.js";
import { smooth } from "../world/maths.js";
import { openSlip } from "./talk.js";

/** @param {ReturnType<typeof import("./day.js").startDay>|null} day */
export function startStops(day) {
  const pose = day?.pose ?? Array.from({ length: 8 }, () => /** @type {Record<string, any>} */ ({}));
  const cls = () => child.cls ?? 4;
  const name = () => CLASSES[cls()][LANG];
  /** @type {(ms: number, f: (k: number) => void, end?: () => void) => void} */
  const move = day
    ? day.move
    : (_, f, end) => {
        f(1);
        end?.();
      };

  // ---- the timetable and the bell
  const marks = $$("[data-go]");
  const now = $("[data-table]");
  const table = /** @type {HTMLDialogElement|null} */ ($("#table"));
  const next = $("[data-next]");
  const prev = $("[data-prev]");
  const say = $("[data-say]");
  now?.addEventListener("click", () => table?.showModal());
  for (const a of marks)
    a.addEventListener("click", (e) => {
      if (!day) {
        table?.close();
        return;
      }
      e.preventDefault();
      table?.close();
      day.go(Number(a.dataset.go));
    });
  next?.addEventListener("click", () => {
    next.classList.remove("rung");
    void next.offsetWidth;
    next.classList.add("rung");
    if (day) day.go(day.at === 7 ? 0 : day.at + 1);
  });
  prev?.addEventListener("click", () => day?.go(day.at - 1));
  let told = false;
  /** @type {ReturnType<typeof setTimeout>|undefined} */
  let stay;
  day?.on((i) => {
    for (const a of marks) {
      if (Number(a.dataset.go) === i) a.setAttribute("aria-current", "step");
      else a.removeAttribute("aria-current");
    }
    document.documentElement.style.setProperty("--at", String(i));
    const lang = /** @type {HTMLAnchorElement|null} */ ($("[data-lang]"));
    if (lang) lang.hash = i ? `s${i}` : "";
    if (now) {
      const [time, word] = now.children;
      time.textContent = t(`s${i}.t`);
      word.textContent = t(`s${i}`);
    }
    if (next) {
      const [small, big] = /** @type {HTMLElement} */ ($(".to", next)).children;
      small.textContent = i === 7 || i === 0 ? "" : t("ring");
      big.textContent = i === 7 ? t("again") : i === 0 ? t("ring.first") : t(`s${i + 1}`);
    }
    if (prev) prev.hidden = i === 0;
    if (told && say) say.textContent = `${t(`s${i}.t`)}, ${t(`s${i}`)}`;
    told = true;
    // a stop counts when the parent stays, not when they pass
    clearTimeout(stay);
    stay = setTimeout(() => (child.seen = [...child.seen, i]), 4000);
  });
  day?.ready();
  if (!day && now) {
    now.children[0].textContent = "";
    now.children[1].textContent = t("table");
  }

  // ---- the wall: how tall is your child
  const heights = $$("[data-class]");
  const note = $("[data-height]");
  /** Everything that follows from the class. */
  function dress() {
    const c = CLASSES[cls()];
    for (const b of heights) b.setAttribute("aria-pressed", String(child.cls !== null && Number(b.dataset.class) === cls()));
    if (note && child.cls !== null) note.textContent = t("s1.done", { class: name(), age: c.age, size: c.size, sections: c.sections });
    for (const k of $$("[data-kind]")) k.hidden = k.dataset.kind !== band(cls());
    board(thing);
  }
  const tall = () => 0.6 + 0.032 * cls();
  pose[1].kid = { size: tall() };
  for (const b of heights)
    b.addEventListener("click", () => {
      const from = pose[1].kid.size;
      const was = band(cls());
      child.cls = Number(b.dataset.class);
      dispatchEvent(new CustomEvent("child"));
      move(700, (k) => (pose[1].kid.size = from + (tall() - from) * (1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2)));
      dress();
      if (was !== band(cls())) day?.changed();
      day?.touch();
    });

  // ---- assembly: summer or winter
  let season = /** @type {"summer"|"winter"} */ ("winter");
  const seasons = $$("[data-season]");
  for (const b of seasons)
    b.addEventListener("click", () => {
      season = b.dataset.season === "summer" ? "summer" : "winter";
      for (const o of seasons) o.setAttribute("aria-pressed", String(o === b));
      const f = $("[data-first]");
      const l = $("[data-last]");
      if (f) f.textContent = TIMES[season].first;
      if (l) l.textContent = TIMES[season].last;
      for (const p of $$(".placard").slice(0, 2)) {
        p.classList.remove("flip");
        void p.offsetWidth;
        p.classList.add("flip");
      }
      move(500, (k) => (pose[2].boards = { move: [0, 0, 0.12 * Math.sin(Math.PI * k)] }));
    });

  // ---- the classroom: the board answers
  const chalk = $(".chalk");
  let thing = 0;
  /** @param {number} i */
  function board(i) {
    if (!chalk) return;
    const c = CLASSES[cls()];
    const b = band(cls());
    const body = i === 0 ? t(`s3.${b}`) : i === 1 ? t("s3.size", { size: c.size, sections: c.sections }) : t(`s3.who.${b}`);
    const [h, list] = chalk.children;
    h.textContent = t(`s3.h${i}`, { class: name() });
    list.replaceChildren(...body.split("|").map((s, k) => el("li", { style: `--k:${k}` }, s)));
    chalk.classList.remove("write");
    void chalk.offsetWidth;
    chalk.classList.add("write");
    for (const x of $$("[data-thing]")) x.setAttribute("aria-pressed", String(Number(x.dataset.thing) === i));
  }
  for (const b of $$("[data-thing]"))
    b.addEventListener("click", () => {
      thing = Number(b.dataset.thing);
      const o = (pose[3][`thing${thing}`] = { move: [0, 0, 0] });
      move(560, (k) => (o.move[2] = 0.3 * Math.sin(Math.PI * k)));
      board(thing);
    });

  // ---- workshop, small children: a tower
  const block = $("[data-block]");
  const tower = $("[data-blocks]");
  const cubes = $$(".cube");
  let up = 0;
  const size = (/** @type {number} */ i, /** @type {number} */ v) => (pose[4][`blk${i}`] = { ...pose[4][`blk${i}`], size: v });
  for (let i = 0; i < 5; i++) size(i, 0);
  const letters = () => cubes.forEach((c, i) => c.classList.toggle("gone", i >= up));
  letters();
  block?.addEventListener("click", () => {
    if (up === 5) {
      up = 0;
      letters();
      move(
        700,
        (k) => {
          for (let i = 0; i < 5; i++)
            pose[4][`blk${i}`] = { size: 1 - smooth(k * 1.4 - 0.4), turn: (i % 2 ? 1 : -1) * k * 1.3 * (i / 4), move: [(i % 2 ? 1 : -1) * k * i * 0.32, 0, -k * k * 0.5 * i] };
        },
        () => {
          for (let i = 0; i < 5; i++) pose[4][`blk${i}`] = { size: 0 };
        },
      );
      block.textContent = t("s4.a.do");
      if (tower) tower.textContent = t("s4.a.fact");
      return;
    }
    const i = up++;
    move(
      520,
      (k) => {
        const q = k < 0.7 ? 1 - (k / 0.7) ** 2 : 0.05 * Math.sin(((k - 0.7) / 0.3) * Math.PI);
        pose[4][`blk${i}`] = { size: 1, move: [0, 0, q * 2.4] };
      },
      letters,
    );
    if (up === 5) {
      block.textContent = t("s4.a.again");
      if (tower) tower.textContent = t("s4.a.done");
    }
  });

  // ---- workshop, middle: five books stick out
  const shelf = $("[data-shelf]");
  let book = -1;
  for (const b of $$("[data-book]"))
    b.addEventListener("click", () => {
      const i = Number(b.dataset.book);
      const old = book;
      book = i;
      move(480, (k) => {
        const s = smooth(k);
        pose[4][`book${i}`] = { move: [0, -0.75 * s, 0.06 * s], turn: -0.16 * s };
        if (old >= 0 && old !== i) pose[4][`book${old}`] = { move: [0, -0.75 * (1 - s), 0.06 * (1 - s)], turn: -0.16 * (1 - s) };
      });
      if (shelf) shelf.textContent = t(`s4.b.k${i}`);
      for (const x of $$("[data-book]")) x.setAttribute("aria-pressed", String(x === b));
    });

  // ---- workshop, big children: two colours make a third
  const mixText = $("[data-mix]");
  const DYE = [[0.72, 0.05, 0.03], [0.93, 0.5, 0.02], [0.05, 0.25, 0.75]];
  /** @type {Record<string, number[]>} */
  const MADE = { "01": [0.9, 0.2, 0.01], 12: [0.05, 0.35, 0.06], "02": [0.16, 0.07, 0.04] };
  const CLEAR = [0.72, 0.8, 0.84];
  let flask = CLEAR;
  /** @type {number|null} */
  let poured = null;
  /** @param {number[]} to */
  const dye = (to) => {
    const from = flask;
    flask = to;
    move(900, (k) => {
      if (day) day.world.tint = from.map((v, i) => v + (to[i] - v) * smooth(k * 2 - 1));
    });
  };
  for (const b of $$("[data-jar]"))
    b.addEventListener("click", () => {
      const i = Number(b.dataset.jar);
      if (poured === i) return;
      const x = [2.0, 1.0, -0.98][i];
      const side = x > 0 ? 1 : -1;
      move(1300, (k) => {
        const go = smooth(Math.min(1, k * 3)) * smooth(Math.min(1, (1 - k) * 3));
        pose[4][`jar${i}`] = { move: [x * 0.72 * go, -0.1 * go, 1.05 * go], turn: side * 1.15 * smooth(Math.min(1, k * 3 - 0.6)) * smooth(Math.min(1, (1 - k) * 3)) };
      });
      if (poured === null) {
        poured = i;
        dye(DYE[i]);
        if (mixText) mixText.textContent = t("s4.c.one", { a: t(`s4.c.j${i}`) });
      } else {
        const key = [poured, i].sort().join("");
        poured = null;
        dye(MADE[key]);
        if (mixText) mixText.textContent = t(`s4.c.${key}`);
      }
    });

  // ---- lunch
  const tiffin = $("[data-tiffin]");
  const menu = $("[data-menu]");
  let lid = false;
  tiffin?.addEventListener("click", () => {
    lid = !lid;
    const to = lid;
    move(900, (k) => {
      const s = smooth(to ? k : 1 - k);
      pose[5].tier1 = { move: [0, 0, 0.42 * s] };
      pose[5].tier2 = { move: [0, 0, 0.86 * s] };
      pose[5].lid = { move: [0.5 * s, 0, 1.34 * s], turn: 0.5 * s };
    });
    tiffin.setAttribute("aria-pressed", String(lid));
    const w = $(".sr", tiffin);
    if (w) w.textContent = t(lid ? "s5.shut" : "s5.tiffin");
    if (menu) menu.textContent = t(lid ? "s5.menu" : "s5.fact");
  });
  const leaves = $$("[data-leaf]");
  let page = 0;
  const read = $("[data-read]");
  $("[data-turn]")?.addEventListener("click", () => {
    // on a phone the diary is far away, so the page is held up close
    const held = read && innerWidth / innerHeight < 0.85;
    if (!held || !read.hidden) page = (page + 1) % 5;
    if (read) {
      read.hidden = !held;
      $("#s5 .line")?.classList.toggle("reading", Boolean(held));
      const [ask, reply] = read.children;
      ask.textContent = t(`s5.q${page}`);
      reply.textContent = t(`s5.a${page}`);
    }
    for (const l of leaves) {
      l.hidden = Number(l.dataset.leaf) !== page;
      l.classList.add("fresh");
    }
  });

  // ---- the last bell: your bus
  const stand = $("[data-stand]");
  const side = $(".side");
  const box = /** @type {HTMLInputElement|null} */ ($("#area"));
  const YARD = -8;
  pose[6].bus = { move: [YARD, 0, 0] };
  side?.classList.add("gone");
  let ride = 0;
  $("[data-area]")?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!box || !stand) return;
    const a = findArea(box.value);
    box.setAttribute("aria-invalid", String(!a));
    if (!a) {
      stand.replaceChildren(el("p", {}, t("s6.none")));
      return;
    }
    box.value = a[LANG];
    child.area = a[LANG];
    box.blur();
    const r = ROUTES[a.route - 1];
    stand.replaceChildren(
      el("b", { style: `--c:${r.hex}` }, t("s6.route", { no: a.route })),
      el("p", { class: "big" }, a[LANG]),
      el("p", {}, t("s6.pick", { time: before(TIMES[season].first, a.mins) })),
      el("p", {}, t("s6.drop", { time: before(TIMES[season].last, -a.mins) })),
    );
    const id = ++ride;
    const from = pose[6].bus.move[0];
    side?.classList.add("gone");
    const arrive = () => {
      if (id !== ride) return;
      if (day) day.world.tint = [...r.tint];
      move(
        1900,
        (k) => {
          if (id !== ride) return;
          // on a phone it stops nearer the sign
          const halt = innerWidth / innerHeight < 0.85 ? 1.25 : 0;
          const s = 1 - (1 - k) ** 3;
          pose[6].bus = { move: [YARD + (halt - YARD) * s, 0, 0.03 * Math.abs(Math.sin(k * 22)) * (1 - k)] };
        },
        () => side?.classList.remove("gone"),
      );
    };
    if (from > YARD + 0.5)
      move(
        900,
        (k) => {
          if (id === ride) pose[6].bus = { move: [from + (9 - from) * k * k, 0, 0] };
        },
        arrive,
      );
    else arrive();
  });
  if (box && child.area) box.value = AREAS.find((a) => a.en === child.area || a.hi === child.area)?.[LANG] ?? "";

  // the workshop and the bus share one pot of paint
  day?.on((i) => {
    if (i === 4 && band(cls()) === "c") day.world.tint = [...flask];
  });

  // ---- the bag: three papers
  for (const b of $$("[data-slip].paper"))
    b.addEventListener("click", () => {
      const i = Number(b.dataset.slip);
      const o = (pose[7][`slip${i}`] = { move: [0, 0, 0] });
      move(
        460,
        (k) => {
          const s = smooth(k);
          o.move[2] = 1.5 * s;
          o.move[1] = -0.3 * s;
        },
        () => {
          const d = /** @type {HTMLDialogElement|null} */ (i === 2 ? $("#ask") : $(`#p${i}`));
          if (!d) return;
          if (i === 2) openSlip("visit");
          else d.showModal();
          d.addEventListener("close", () => move(420, (k) => (o.move = [0, -0.3 * (1 - smooth(k)), 1.5 * (1 - smooth(k))])), { once: true });
        },
      );
    });
  addEventListener("sent", (e) => {
    const { ref } = /** @type {CustomEvent} */ (e).detail;
    const tag = $("[data-tag]");
    const bye = $("[data-bye]");
    if (tag) tag.textContent = ref;
    if (bye) bye.textContent = t("s7.packed");
  });
  addEventListener("child", dress);
  dress();
  if (document.documentElement.classList.contains("flat")) for (let i = 0; i < 5; i++) cubes[i]?.classList.remove("gone");
}
