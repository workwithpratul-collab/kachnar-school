/** @param {string} s @param {ParentNode} [p] @returns {HTMLElement|null} */
export const $ = (s, p = document) => p.querySelector(s);
/** @param {string} s @param {ParentNode} [p] @returns {HTMLElement[]} */
export const $$ = (s, p = document) => [...p.querySelectorAll(s)].map((e) => /** @type {HTMLElement} */ (e));
/** @param {string} tag @param {Record<string, any>} [props] @param {...(Node|string)} kids @returns {any} */
export function el(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "class") e.className = v;
    else if (k in e && !k.startsWith("aria")) /** @type {any} */ (e)[k] = v;
    else e.setAttribute(k, v);
  }
  e.append(...kids);
  return e;
}
/** What the parent told us so far. It follows them from page to page. */
export const child = {
  get cls() {
    const v = get("kachnar-class");
    return v === null || !/^\d+$/.test(v) ? null : Math.min(14, +v);
  },
  set cls(v) {
    put("kachnar-class", String(v));
  },
  get area() {
    return get("kachnar-area") ?? "";
  },
  set area(v) {
    put("kachnar-area", v);
  },
  /** Stops where the parent stayed a while. */
  get seen() {
    return [...new Set((get("kachnar-stayed") ?? "").match(/[0-7]/g) ?? [])].sort().map(Number);
  },
  set seen(v) {
    put("kachnar-stayed", v.join(""));
  },
};
/** @param {string} k */
function get(k) {
  try {
    return sessionStorage.getItem(k);
  } catch {
    return null;
  }
}
/** @param {string} k @param {string} v */
function put(k, v) {
  try {
    sessionStorage.setItem(k, v);
  } catch {
    // Private windows may refuse. The page works without it.
  }
}
export { get as recall, put as remember };
