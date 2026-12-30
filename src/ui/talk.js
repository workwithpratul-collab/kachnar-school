// The note pinned to every page: call, WhatsApp, ask or visit. And the slip that goes to the office.
import { IS_DEMO, LANG, PHONE, WHATSAPP } from "../config.js";
import { AREAS, CLASSES, findArea } from "../data/school.js";
import { WANTS, WHEN, isOpen, message, phone, send } from "../data/enquiry.js";
import { all, t } from "../words.js";
import { $, $$, child, el } from "./dom.js";

/** @param {string} want */
export function openSlip(want) {
  const d = /** @type {HTMLDialogElement|null} */ ($("#ask"));
  const box = d && $("[data-slip]", d);
  if (!d || !box) return;
  slip(box, want);
  d.showModal();
  /** @type {HTMLElement|null} */ ($("h2", d))?.focus();
}
export function startTalk() {
  const d = /** @type {HTMLDialogElement|null} */ ($("#talk"));
  if (!d) return;
  const closed = $("[data-closed]", d);
  const demo = $("[data-demo]", d);
  for (const b of $$("[data-talk]"))
    b.addEventListener("click", () => {
      if (closed) closed.hidden = isOpen(new Date());
      if (demo) demo.textContent = "";
      d.showModal();
    });
  for (const b of $$("[data-way]", d))
    b.addEventListener("click", () => {
      const way = b.dataset.way;
      if (way === "ask" || way === "visit") {
        d.close();
        openSlip(way === "visit" ? "visit" : "");
        return;
      }
      const text = message({ cls: child.cls, area: child.area, want: "" }, LANG, all);
      if (IS_DEMO) {
        if (demo) demo.textContent = way === "wa" ? `“${text.replaceAll("\n", " · ")}” ${t("ok.demo")}` : t("ok.demo");
      } else location.href = way === "wa" ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}` : `tel:${PHONE}`;
    });
  // a tap beside a sheet puts it away
  for (const s of $$("dialog"))
    s.addEventListener("click", (e) => {
      if (e.target === s) /** @type {HTMLDialogElement} */ (s).close();
    });
}

let made = 0;
/** Builds the slip: one question at a time. What the day already knows is filled in. @param {HTMLElement} box @param {string} want */
export function slip(box, want) {
  const id = `q${++made}`;
  const v = { cls: child.cls, area: child.area, want, name: "", phone: "", when: "", lang: LANG, day: "", note: "" };
  /** @type {("cls"|"area"|"want"|"who"|"when")[]} */
  const steps = ["cls", "area", "want", "who", "when"];
  let at = 0;
  const inDialog = Boolean(box.closest("dialog"));

  /** @param {string} name @param {[string, string][]} list @param {string} now @param {(v: string) => void} pick */
  const chips = (name, list, now, pick) =>
    el(
      "div",
      { class: "chips", role: "radiogroup", "aria-labelledby": `${id}-h` },
      ...list.map(([k, w]) => {
        const r = el("input", { type: "radio", name: `${id}-${name}`, value: k, checked: k === now });
        r.addEventListener("change", () => pick(k));
        return el("label", {}, r, el("span", {}, w));
      }),
    );
  /** @param {string} key @param {string} label @param {Record<string, any>} props @param {(v: string) => void} set */
  const field = (key, label, props, set) => {
    const i = el("input", { id: `${id}-${key}`, ...props });
    i.addEventListener("input", () => {
      set(i.value);
      i.removeAttribute("aria-invalid");
    });
    return el("p", { class: "field" }, el("label", { htmlFor: i.id }, label), i);
  };
  const soon = new Date(Date.now() + 864e5).toISOString().slice(0, 10);

  function draw(focus = false) {
    const step = steps[at];
    const err = el("p", { class: "err", role: "alert" });
    /** @type {Node[]} */
    let body = [];
    let head = t(`q.${step}`);
    if (step === "cls") body = [chips("cls", CLASSES.map((c, i) => [String(i), c[LANG]]), String(v.cls ?? ""), (x) => (v.cls = child.cls = Number(x)))];
    if (step === "area")
      body = [
        field("area", t("s6.label"), { value: v.area, autocomplete: "address-level3" }, (x) => (v.area = x)),
        chips("areas", AREAS.map((a) => [a[LANG], a[LANG]]), v.area, (x) => {
          v.area = child.area = x;
          const i = /** @type {HTMLInputElement|null} */ ($(`#${id}-area`, box));
          if (i) i.value = x;
        }),
      ];
    if (step === "want") body = [chips("want", WANTS.map((w) => [w, t(`want.${w}`)]), v.want, (x) => (v.want = x))];
    if (step === "who")
      body = [
        field("name", t("q.name"), { value: v.name, autocomplete: "name", maxLength: 80 }, (x) => (v.name = x)),
        field("phone", t("q.phone"), { value: v.phone, type: "tel", inputMode: "numeric", autocomplete: "tel-national", maxLength: 16 }, (x) => (v.phone = x)),
      ];
    if (step === "when") {
      if (v.want === "visit") {
        head = t("q.day");
        body.push(field("day", t("q.day"), { type: "date", min: soon, value: v.day }, (x) => (v.day = x)));
      }
      body.push(chips("when", (v.want === "visit" ? WHEN.slice(0, 2) : WHEN).map((w) => [w, t(`when.${w}`)]), v.when, (x) => (v.when = x)));
      body.push(el("p", { class: "ask-lang" }, t("q.lang")), chips("lang", [["en", t("q.en")], ["hi", t("q.hi")]], v.lang, (x) => (v.lang = x)));
      if (child.seen.length) body.push(el("p", { class: "small" }, t("q.seen")));
    }
    const back = el("button", { type: "button", class: "plainly" }, t("back"));
    back.addEventListener("click", () => {
      at--;
      draw(true);
    });
    const h = el("h2", { id: inDialog ? "ask-h" : `${id}-h`, tabIndex: -1 }, head);
    const form = el(
      "form",
      { noValidate: true },
      el("p", { class: "step" }, t("q.step", { n: at + 1, of: steps.length }), el("i", { style: `--n:${at + 1}` })),
      h,
      ...body,
      err,
      el("p", { class: "go" }, ...(at ? [back] : []), el("button", { class: "tab" }, t(at === steps.length - 1 ? "q.send" : "q.next"))),
    );
    if (inDialog) for (const g of $$(".chips", form)) g.setAttribute("aria-labelledby", "ask-h");
    form.addEventListener("submit", (/** @type {Event} */ e) => {
      e.preventDefault();
      const [bad, where] = wrong(step);
      if (bad) {
        err.textContent = t(bad);
        const i = /** @type {HTMLInputElement|null} */ (where && $(`#${id}-${where}`, box));
        i?.setAttribute("aria-invalid", "true");
        i?.focus();
        return;
      }
      if (step === "area") {
        const a = findArea(v.area);
        if (a) v.area = child.area = a[LANG];
      }
      if (++at < steps.length) draw(true);
      else finish();
    });
    box.replaceChildren(form);
    if (focus) h.focus();
  }
  /** @param {string} step @returns {[string, string]} */
  function wrong(step) {
    if (step === "cls" && v.cls === null) return ["e.pick", ""];
    if (step === "area" && !v.area.trim()) return ["e.pick", "area"];
    if (step === "want" && !v.want) return ["e.pick", ""];
    if (step === "who") {
      if (v.name.trim().length < 2) return ["e.name", "name"];
      if (!phone(v.phone)) return ["e.phone", "phone"];
    }
    if (step === "when") {
      if (v.want === "visit" && (!v.day || v.day < soon || new Date(`${v.day}T12:00:00`).getDay() === 0)) return ["e.day", "day"];
      if (!v.when) return ["e.pick", ""];
    }
    return ["", ""];
  }
  function finish() {
    const num = phone(v.phone) ?? "";
    const done = send({ cls: v.cls ?? 0, area: v.area.trim(), want: v.want, name: v.name.trim(), phone: num, when: v.when, lang: v.lang, day: v.want === "visit" ? v.day : undefined, seen: child.seen.length ? child.seen : undefined });
    const text = [t("name"), `${t("ok.ref")}: ${done.ref}`, `${CLASSES[done.cls][LANG]}, ${done.area}`, `${t(`want.${done.want}`)}${done.day ? `, ${done.day}` : ""}`, `${done.name}, ${done.phone}`, t("concept")].join("\n");
    const save = el("a", { class: "tab", download: `${done.ref}.txt`, href: URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" })) }, t("ok.save"));
    const h = el("h2", { id: inDialog ? "ask-h" : `${id}-h`, tabIndex: -1 }, t("ok.h"));
    const home = document.documentElement.dataset.root === "./" || document.body.classList.contains("day") ? "" : "../";
    box.replaceChildren(
      el(
        "div",
        { class: "done" },
        h,
        el("p", { class: "stamp" }, el("small", {}, t("ok.ref")), el("b", {}, done.ref)),
        el("p", {}, t("ok.t", { phone: num, when: t(`when.${done.when}`).toLowerCase() })),
        el("p", { class: "small" }, t("ok.demo")),
        el("p", { class: "go" }, el("a", { class: "plainly", href: `${home}office/` }, t("ok.board")), save),
      ),
    );
    h.focus();
    dispatchEvent(new CustomEvent("sent", { detail: done }));
  }
  draw();
}
