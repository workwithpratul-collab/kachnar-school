// The office's board: slips on cork, five columns, the late ones first.
import { CLASSES } from "../data/school.js";
import { STAGES, late, samples, saved, store } from "../data/enquiry.js";
import { LANG } from "../config.js";
import { t } from "../words.js";
import { $, el } from "./dom.js";

export function startBoard() {
  const cork = $("[data-cork]");
  if (!cork) return;
  const now = Date.now();
  let list = saved();
  if (!list.some((e) => e.sample)) list = [...list, ...samples(now)];
  const ago = (/** @type {number} */ at) => {
    const h = Math.max(1, Math.round((now - at) / 36e5));
    return h < 48 ? t("o.ago.h", { n: h }) : t("o.ago.d", { n: Math.round(h / 24) });
  };
  /** @param {string} [focus] */
  function draw(focus) {
    store(list);
    cork?.replaceChildren(
      ...STAGES.map((s) => {
        const mine = list.filter((e) => e.stage === s).sort((a, b) => Number(late(b, now)) - Number(late(a, now)) || b.at - a.at);
        return el(
          "section",
          { class: `col ${s}` },
          el("h2", {}, t(`o.${s}`), " ", el("small", {}, String(mine.length))),
          ...(mine.length ? mine.map(card) : [el("p", { class: "none" }, t("o.empty"))]),
        );
      }),
    );
    const c = $("[data-counts]");
    const wait = list.filter((e) => e.stage === "new").length;
    /** @type {Record<number, number>} */
    const n = {};
    for (const e of list) n[e.cls] = (n[e.cls] ?? 0) + 1;
    const top = Object.entries(n).sort((a, b) => b[1] - a[1])[0];
    if (c) c.replaceChildren(el("b", {}, String(wait)), ` ${t("o.wait")}. ${t("o.most")}: `, el("b", {}, top ? CLASSES[Number(top[0])][LANG] : ""));
    if (focus) document.getElementById(`m-${focus}`)?.focus();
  }
  /** @param {import("../data/enquiry.js").Enquiry} e */
  function card(e) {
    const s = el("select", { id: `m-${e.ref}` }, ...STAGES.map((k) => el("option", { value: k, selected: k === e.stage }, t(`o.${k}`))));
    s.addEventListener("change", () => {
      e.stage = s.value;
      draw(e.ref);
    });
    return el(
      "article",
      { class: `pinned${late(e, now) ? " late" : ""}` },
      el("p", { class: "ref" }, e.ref, " ", el("small", {}, ago(e.at)), ...(e.sample ? [" ", el("small", { class: "smp" }, t("o.sample"))] : [])),
      el("h3", {}, e.name),
      el("p", {}, `${CLASSES[e.cls][LANG]}, ${e.area}`),
      el("p", {}, `${t("o.wants")}: ${t(`want.${e.want}`)}${e.day ? `, ${e.day}` : ""}`),
      el("p", {}, `${e.phone}, ${t(`when.${e.when}`)}`),
      ...(e.seen?.length ? [el("p", {}, `${t("o.seen")}: ${e.seen.map((i) => t(`s${i}`)).join(", ")}`)] : []),
      ...(late(e, now) ? [el("p", { class: "warn" }, t("o.late"))] : []),
      el("p", { class: "mv" }, el("label", { htmlFor: s.id }, t("o.move")), " ", s),
    );
  }
  $("[data-reset]")?.addEventListener("click", () => {
    list = [...list.filter((e) => !e.sample), ...samples(Date.now())];
    draw();
  });
  $("[data-clear]")?.addEventListener("click", () => {
    list = list.filter((e) => e.sample);
    draw();
  });
  draw();
}
