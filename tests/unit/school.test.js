import { describe, expect, it } from "vitest";
import { AREAS, CLASSES, ROUTES, band, before, fees, findArea, rupees } from "../../src/data/school.js";
import { isOpen, late, phone, ref, samples } from "../../src/data/enquiry.js";
import words from "../../src/data/words.json";
import scenes from "../../src/data/scenes.json";

describe("fees", () => {
  it("adds up to the total for every class", () => {
    CLASSES.forEach((_, i) => {
      const f = fees(i, { bus: true, fresh: true });
      expect(f.rows.reduce((s, r) => s + r.sum, 0)).toBe(f.total);
      expect(f.total).toBeGreaterThan(fees(i, { fresh: true }).total);
      expect(fees(i, { fresh: true }).total).toBeGreaterThan(fees(i).total);
    });
  });
  it("writes rupees the Indian way", () => {
    expect(rupees(123456, "en")).toBe("₹1,23,456");
    expect(rupees(123456, "hi")).toBe("₹1,23,456");
  });
});
describe("the bus", () => {
  it("finds an area in either script and ignores case", () => {
    for (const a of AREAS) {
      expect(findArea(a.en.toUpperCase())).toBe(a);
      expect(findArea(` ${a.hi} `)).toBe(a);
      expect(ROUTES[a.route - 1]).toBeTruthy();
    }
    expect(findArea("Paris")).toBeFalsy();
    expect(findArea("")).toBeFalsy();
  });
  it("counts back from the bell, and forward for the way home", () => {
    expect(before("8:00", 35)).toBe("7:25");
    expect(before("1:40", -35)).toBe("2:15");
  });
});
it("shows the right workshop for the age", () => {
  expect([0, 4, 5, 9, 10, 14].map(band)).toEqual(["a", "a", "b", "b", "c", "c"]);
});
describe("an enquiry", () => {
  it("accepts Indian mobile numbers however they are typed", () => {
    for (const v of ["9876543210", "+91 98765 43210", "09876543210", "91-9876543210"]) expect(phone(v)).toBe("9876543210");
    for (const v of ["12345", "5876543210", "98765432101", "abc"]) expect(phone(v)).toBe(null);
  });
  it("gets a number and is late after a day", () => {
    const now = Date.now();
    expect(ref(7, 2026)).toBe("KS-26-0007");
    expect(samples(now).filter((e) => late(e, now))).toHaveLength(1);
    expect(samples(now).every((e) => e.sample)).toBe(true);
  });
});
it("knows when the office is open in India, wherever the parent is", () => {
  expect(isOpen(new Date("2026-12-30T04:00:00Z"))).toBe(true); // Wednesday 9:30
  expect(isOpen(new Date("2026-12-30T12:00:00Z"))).toBe(false); // 17:30
  expect(isOpen(new Date("2027-01-03T04:00:00Z"))).toBe(false); // Sunday
});
it("says everything in both languages, and the Hindi is Hindi", () => {
  for (const [k, v] of Object.entries(words)) {
    // an empty pair is a line that a sample document fills
    expect(Boolean(v.hi), k).toBe(Boolean(v.en));
    const gaps = (/** @type {string} */ s) => (s.match(/\{\w+\}/g) ?? []).sort();
    expect(gaps(v.hi), k).toEqual(gaps(v.en));
  }
});
it("has all ten paper scenes", () => {
  expect(Object.keys(scenes).sort()).toEqual(["0", "1", "2", "3", "4a", "4b", "4c", "5", "6", "7"]);
});
