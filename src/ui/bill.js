import { fees, rupees } from "../data/school.js";
import { LANG } from "../config.js";
import { t } from "../words.js";
import { $, $$, child, el } from "./dom.js";

/** The yearly bill, for the class the parent chose. */
export function startBills() {
  for (const b of $$("[data-bill]")) {
    const cls = /** @type {HTMLSelectElement} */ ($("[data-cls]", b));
    const bus = /** @type {HTMLInputElement} */ ($("[data-bus]", b));
    const fresh = /** @type {HTMLInputElement} */ ($("[data-fresh]", b));
    const body = $("tbody", b);
    const total = $("[data-total]", b);
    const month = $("[data-month]", b);
    const draw = () => {
      const f = fees(Number(cls.value), { bus: bus.checked, fresh: fresh.checked });
      body?.replaceChildren(...f.rows.map((r) => el("tr", {}, el("th", { scope: "row" }, t(`f.${r.id}`)), el("td", {}, rupees(r.sum, LANG)))));
      if (total) total.textContent = rupees(f.total, LANG);
      if (month) month.textContent = t("f.month", { sum: rupees(Math.round(f.total / 1200) * 100, LANG) });
    };
    const read = () => {
      cls.value = String(child.cls ?? 0);
      draw();
    };
    cls.addEventListener("change", () => {
      child.cls = Number(cls.value);
      draw();
      dispatchEvent(new CustomEvent("child"));
    });
    bus.addEventListener("change", draw);
    fresh.addEventListener("change", draw);
    addEventListener("child", read);
    read();
  }
}
