// Writes every page twice, in English and in Hindi, from the templates in pages/.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { AREAS, CLASSES, TIMES, before, fees, rupees } from "../src/data/school.js";

const read = (/** @type {string} */ p) => readFileSync(p, "utf8");
export const NAMES = readdirSync("pages")
  .filter((f) => f.endsWith(".html"))
  .map((f) => f.slice(0, -5));

/** @param {string} name @param {"en"|"hi"} lang */
function page(name, lang) {
  const W = JSON.parse(read("src/data/words.json"));
  const t = (/** @type {string} */ k, /** @type {Record<string,any>} */ g = {}) => {
    if (!W[k]) throw new Error(`No words for ${k}`);
    return W[k][lang].replace(/\{(\w+)\}/g, (/** @type {string} */ m, /** @type {string} */ q) => g[q] ?? m);
  };
  const L = (/** @type {{en:string,hi:string}} */ v) => v[lang];
  const home = name === "home";
  const up = (home ? "" : "../") + (lang === "hi" ? "../" : "");
  const here = lang === "hi" ? (home ? "./" : "../") : home ? "./" : "../";
  const other = lang === "en" ? `${home ? "" : "../"}hi/${home ? "" : `${name}/`}` : `${home ? "../" : `../../${name}/`}`;
  const sum = (/** @type {number} */ n) => rupees(n, lang);
  /** Lists that come from the data, so a page can never disagree with the tools. @type {Record<string, () => string>} */
  const lists = {
    classes: () => CLASSES.map((c, i) => `<button class="on height" data-at="c${i}" data-class="${i}" aria-pressed="false">${L(c)}</button>`).join("\n"),
    options: () => CLASSES.map((c, i) => `<option value="${i}">${L(c)}</option>`).join(""),
    areas: () => AREAS.map((a) => `<option value="${L(a)}"></option>`).join(""),
    strip: () => Array.from({ length: 8 }, (_, i) => `<li><a href="${home ? "" : here}#s${i}" data-go="${i}"><time>${t(`s${i}.t`)}</time><span>${t(`s${i}`)}</span></a></li>`).join("\n"),
    fees: () => CLASSES.map((c, i) => `<tr><th scope="row">${L(c)}</th><td>${sum(fees(i, { fresh: true }).total)}</td><td>${sum(fees(i).total)}</td></tr>`).join("\n"),
    steps: () => [0, 1, 2, 3, 4].map((i) => `<li><b>${t(`a.s${i}`)}</b><p>${t(`a.s${i}.t`)}</p></li>`).join("\n"),
    papers: () => [0, 1, 2, 3, 4, 5].map((i) => `<li><label><input type="checkbox" data-paper="${i}"> <span>${t(`a.p${i}`)}</span></label></li>`).join("\n"),
    papersPlain: () => [0, 1, 2, 3, 4, 5].map((i) => `<li>${t(`a.p${i}`)}</li>`).join("\n"),
    dates: () => [0, 1, 2, 3].map((i) => `<div><dt>${t(`a.d${i}`)}</dt><dd>${t(`a.d${i}.t`)}</dd></div>`).join("\n"),
    disclosure: () =>
      [0, 1, 2, 3, 4]
        .map((g) => {
          const rows = Object.keys(W).filter((k) => new RegExp(`^d\\.${g}\\.\\d+$`).test(k));
          return `<section class="form"><h2>${t(`d.g${g}`)}</h2><table><tbody>${rows
            .map((k, i) => `<tr><td class="no">${i + 1}</td><th scope="row">${t(k)}</th><td>${t(`${k}.v`) || `<span class="stub">${t("d.file")}</span>`}</td></tr>`)
            .join("\n")}</tbody></table></section>`;
        })
        .join("\n"),
    buses: () => AREAS.map((a) => `<tr><th scope="row">${L(a)}</th><td>${t("s6.route", { no: a.route })}</td><td>${before(TIMES.winter.first, a.mins)}</td></tr>`).join("\n"),
    diary: () => [0, 1, 2, 3, 4].map((i) => `<dt>${t(`s5.q${i}`)}</dt><dd>${t(`s5.a${i}`)}</dd>`).join("\n"),
    study: () => ["a", "b", "c"].map((b, i) => `<h3>${t(["p.n25", "p.n37", "p.n812"][i])}</h3><p>${t(`s3.${b}`).replaceAll("|", ". ")}. ${t(`s3.who.${b}`).replaceAll("|", ". ")}.</p>`.replaceAll("..", ".")).join("\n"),
    diaryPages: () => [0, 1, 2, 3, 4].map((i) => `<div class="leafpage" data-leaf="${i}"${i ? " hidden" : ""}><p>${t(`s5.q${i}`)}</p></div>`).join("\n"),
    answers: () => [0, 1, 2, 3, 4].map((i) => `<div class="leafpage" data-leaf="${i}"${i ? " hidden" : ""}><p>${t(`s5.a${i}`)}</p></div>`).join("\n"),
    books: () => [0, 1, 2, 3, 4].map((i) => `<button class="on thing" data-at="k${i}" data-book="${i}"><span class="sr">${t(`s4.b.n${i}`)}</span></button>`).join("\n"),
    jars: () => [0, 1, 2].map((i) => `<button class="on thing" data-at="k${i}" data-jar="${i}"><span class="sr">${t(`s4.c.j${i}`)}</span></button>`).join("\n"),
  };
  let html = read(`pages/${name}.html`);
  html = html.replace(/<!-- part (\w+) -->/g, (_, n) => read(`pages/parts/${n}.html`));
  html = html.replace(/<!-- part (\w+) -->/g, (_, n) => read(`pages/parts/${n}.html`));
  html = html.replace(/<!-- list (\w+) -->/g, (_, n) => lists[n]());
  return html
    .replace(/\{\{([\w.-]+)\}\}/g, (_, k) => t(k))
    .replaceAll("%lang%", lang)
    .replaceAll("%otherlang%", lang === "hi" ? "en" : "hi")
    .replaceAll("%up%", up || "./")
    .replaceAll("%home%", here)
    .replaceAll("%other%", other || "./")
    .replaceAll("%page%", name)
    .replace(new RegExp(` data-me="${name}"`, "g"), ' aria-current="page"')
    .replace(/ data-me="\w+"/g, "");
}
/** @returns {string[]} the files written */
export function makePages() {
  return NAMES.flatMap((name) =>
    /** @type {("en"|"hi")[]} */ (["en", "hi"]).map((lang) => {
      const file = `${lang === "hi" ? "hi/" : ""}${name === "home" ? "" : `${name}/`}index.html`;
      if (file.includes("/")) mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, page(name, lang));
      return file;
    }),
  );
}
if (process.argv[1]?.endsWith("pages.mjs")) console.log(makePages().join("\n"));
