import { $$ } from "./dom.js";
const KEY = "kachnar-papers";
/** The list of papers remembers what a parent already has. */
export function startTicks() {
  /** @type {string[]} */
  let have = [];
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "[]");
    if (Array.isArray(v)) have = v.map(String);
  } catch {
    // Nothing kept, nothing ticked.
  }
  const all = /** @type {HTMLInputElement[]} */ ($$("[data-paper]"));
  for (const b of all) {
    b.checked = have.includes(String(b.dataset.paper));
    b.addEventListener("change", () => {
      have = [...new Set(all.filter((x) => x.checked).map((x) => String(x.dataset.paper)))];
      try {
        localStorage.setItem(KEY, JSON.stringify(have));
      } catch {
        // The ticks stay on screen.
      }
    });
  }
}
