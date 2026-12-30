// Everything the school would edit: classes, fees, times, buses. All of it is sample data.

/** @typedef {{en:string, hi:string}} Two */

/** The three kinds of day: play, middle and senior. @param {number} c class index, 0 is Nursery */
export const band = (c) => (c <= 4 ? "a" : c <= 9 ? "b" : "c");

export const CLASSES = [
  "Nursery", "LKG", "UKG", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12",
].map((n, i) => ({
  id: n.toLowerCase(),
  en: i < 3 ? n : `Class ${n}`,
  hi: i < 3 ? ["नर्सरी", "एलकेजी", "यूकेजी"][i] : `कक्षा ${n}`,
  age: i + 3,
  size: i < 3 ? 24 : i < 8 ? 32 : 36,
  sections: i < 3 ? 3 : i < 11 ? 4 : 5,
}));

/** Yearly fees in rupees. Everything a parent will be asked for, not only tuition. @param {number} c @param {{bus?:boolean, fresh?:boolean}} [o] */
export function fees(c, { bus = false, fresh = false } = {}) {
  const tuition = c < 3 ? 42000 : c < 8 ? 48000 : c < 11 ? 54000 : c < 13 ? 60000 : 69000;
  const rows = [
    { id: "tuition", sum: tuition },
    { id: "annual", sum: 6000 },
    { id: "books", sum: c < 3 ? 2400 : c < 8 ? 4200 : c < 13 ? 5600 : 7200 },
    { id: "uniform", sum: 2800 },
  ];
  if (c >= 9) rows.push({ id: "lab", sum: 2400 });
  if (bus) rows.push({ id: "bus", sum: 14400 });
  if (fresh) rows.push({ id: "admission", sum: 10000 });
  return { rows, total: rows.reduce((s, r) => s + r.sum, 0) };
}
/** @param {number} n @param {string} [lang] */
export const rupees = (n, lang = "en") => `₹${n.toLocaleString(lang === "hi" ? "hi-IN-u-nu-latn" : "en-IN")}`;

export const TIMES = {
  summer: { first: "7:30", last: "1:10" },
  winter: { first: "8:00", last: "1:40" },
};

/** Bus routes. The colour is the colour of the paper bus. */
export const ROUTES = [
  { no: 1, tint: [0.93, 0.48, 0.02], hex: "#f6b928" },
  { no: 2, tint: [0.7, 0.05, 0.03], hex: "#d9412f" },
  { no: 3, tint: [0.02, 0.32, 0.31], hex: "#2a9a97" },
  { no: 4, tint: [0.05, 0.32, 0.07], hex: "#3f9a4a" },
];
/** @type {{en:string, hi:string, route:number, mins:number}[]} mins: how long before the first bell the bus comes */
export const AREAS = [
  { en: "Shankar Nagar", hi: "शंकर नगर", route: 1, mins: 35 },
  { en: "Telibandha", hi: "तेलीबांधा", route: 1, mins: 45 },
  { en: "Avanti Vihar", hi: "अवंति विहार", route: 1, mins: 40 },
  { en: "Devendra Nagar", hi: "देवेंद्र नगर", route: 2, mins: 30 },
  { en: "Pandri", hi: "पंडरी", route: 2, mins: 35 },
  { en: "Mowa", hi: "मोवा", route: 2, mins: 50 },
  { en: "Samta Colony", hi: "समता कॉलोनी", route: 3, mins: 30 },
  { en: "Kota", hi: "कोटा", route: 3, mins: 40 },
  { en: "Tatibandh", hi: "टाटीबंध", route: 3, mins: 50 },
  { en: "Pachpedi Naka", hi: "पचपेड़ी नाका", route: 4, mins: 35 },
  { en: "Amlidih", hi: "अमलीडीह", route: 4, mins: 45 },
  { en: "New Rajendra Nagar", hi: "न्यू राजेंद्र नगर", route: 4, mins: 30 },
];
/** @param {string} bell "8:00" @param {number} mins */
export function before(bell, mins) {
  const [h, m] = bell.split(":").map(Number);
  const t = h * 60 + m - mins;
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
/** Finds an area from what a parent types, in either script. @param {string} q */
export function findArea(q) {
  const s = q.trim().toLowerCase();
  if (s.length < 2) return null;
  return (
    AREAS.find((a) => a.en.toLowerCase().startsWith(s) || a.hi.startsWith(s)) ??
    AREAS.find((a) => a.en.toLowerCase().includes(s) || a.hi.includes(s)) ??
    null
  );
}
