// An enquiry: what it must hold, and where the concept site keeps it.
import { CLASSES } from "./school.js";

export const STAGES = ["new", "called", "visited", "admitted", "later"];
export const WANTS = ["visit", "fees", "dates", "bus", "other"];
export const WHEN = ["morning", "afternoon", "evening"];
const KEY = "kachnar-enquiries";

/** Ten digits, starting 6 to 9, with or without +91, 0, spaces or dashes. @param {string} v */
export function phone(v) {
  const d = v.replace(/[\s()-]/g, "").replace(/^(\+91|91(?=\d{10}$)|0)/, "");
  return /^[6-9]\d{9}$/.test(d) ? d : null;
}

/** @typedef {{ref:string, at:number, cls:number, area:string, want:string, name:string, phone:string, when:string, lang:string, day?:string, note?:string, stage:string, seen?:number[], sample?:boolean}} Enquiry */

/** @param {number} n @param {number} year */
export const ref = (n, year) => `KS-${String(year).slice(2)}-${String(n).padStart(4, "0")}`;

const H = 36e5;
/** What the board shows before anybody writes. @param {number} now @returns {Enquiry[]} */
export function samples(now) {
  /** @type {[number, number, string, string, string, string, string, string][]} */
  const rows = [
    [2, 0, "Shankar Nagar", "visit", "Sample parent A", "9000000001", "morning", "new"],
    [27, 3, "Mowa", "fees", "Sample parent B", "9000000002", "evening", "new"],
    [31, 8, "Kota", "bus", "Sample parent C", "9000000003", "afternoon", "called"],
    [52, 1, "Tatibandh", "visit", "Sample parent D", "9000000004", "morning", "visited"],
    [76, 0, "Pandri", "dates", "Sample parent E", "9000000005", "evening", "called"],
    [98, 13, "Amlidih", "fees", "Sample parent F", "9000000006", "morning", "admitted"],
    [120, 3, "Telibandha", "visit", "Sample parent G", "9000000007", "afternoon", "later"],
  ];
  return rows.map(([h, cls, area, want, name, ph, when, stage], i) => ({
    ref: ref(180 - i, 2026), at: now - h * H, cls, area, want, name, phone: ph, when, stage,
    lang: i % 3 ? "hi" : "en", sample: true,
  }));
}
/** Not called back within a day. @param {Enquiry} e @param {number} now */
export const late = (e, now) => e.stage === "new" && now - e.at > 24 * H;

/** @returns {Enquiry[]} */
export function saved() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
/** @param {Enquiry[]} l */
function keep(l) {
  try {
    localStorage.setItem(KEY, JSON.stringify(l));
  } catch {
    // Private windows may refuse. The slip on screen still has the number.
  }
}
/** @param {Omit<Enquiry, "ref"|"at"|"stage">} e @param {number} [now] @returns {Enquiry} */
export function send(e, now = Date.now()) {
  const all = saved();
  const done = { ...e, ref: ref(181 + all.filter((x) => !x.sample).length, new Date(now).getFullYear()), at: now, stage: "new" };
  keep([done, ...all]);
  return done;
}
/** @param {Enquiry[]} l */
export const store = (l) => keep(l);

/** The message a parent sends on WhatsApp, already written. @param {{cls:number|null, area:string, want:string}} e @param {string} lang @param {Record<string,string>} w */
export function message({ cls, area, want }, lang, w) {
  const c = cls === null ? null : CLASSES[cls][lang === "hi" ? "hi" : "en"];
  return [w["wa.hello"], c && `${w["wa.class"]}: ${c}`, area && `${w["wa.area"]}: ${area}`, want && `${w["wa.want"]}: ${w[`want.${want}`]}`]
    .filter(Boolean)
    .join("\n");
}
/** The office answers from 8 to 3, Monday to Saturday, India time. @param {Date} d */
export function isOpen(d) {
  const [day, hour] = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", weekday: "short", hour: "numeric", hourCycle: "h23" })
    .formatToParts(d)
    .filter((p) => p.type === "weekday" || p.type === "hour")
    .map((p) => p.value);
  return day !== "Sun" && Number(hour) >= 8 && Number(hour) < 15;
}
