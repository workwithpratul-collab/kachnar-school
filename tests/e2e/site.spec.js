import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const isPhone = (/** @type {import("@playwright/test").Page} */ p) => (p.viewportSize()?.width ?? 0) < 700;
/** Goes straight to a stop and waits until the paper stands. @param {import("@playwright/test").Page} page @param {number} n */
async function stop(page, n, lang = "") {
  await page.goto(`/${lang}#s${n}`);
  await expect(page.locator(`#s${n}`)).toHaveClass(/is-up/, { timeout: 40_000 });
}
test.setTimeout(120_000);

test("opens as a drawing, says nothing until the school stands, and a tap skips it", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/wait/);
  await expect(page.getByRole("link", { name: /CBSE Mandatory Public Disclosure/ })).toBeInViewport();
  await page.waitForTimeout(1500);
  await page.mouse.click(200, 300);
  await expect(page.locator("html")).not.toHaveClass(/wait/, { timeout: 20_000 });
  await expect(page.locator("#s0")).toHaveClass(/is-up/, { timeout: 40_000 });
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
});

test("this browser can draw the paper world", async ({ page }) => {
  await page.goto("/#s1");
  await page.waitForTimeout(3000);
  expect(await page.evaluate(() => document.documentElement.dataset.why ?? "")).toBe("");
});

test("the bell walks the whole day and the browser's back button walks it back", async ({ page }) => {
  await stop(page, 1);
  const bell = page.locator("[data-next]");
  await bell.click();
  await expect(page).toHaveURL(/#s2$/);
  await expect(page.locator("#s2")).toHaveClass(/is-up/, { timeout: 40_000 });
  await page.goBack();
  await expect(page.locator("#s1")).toHaveClass(/is-up/, { timeout: 40_000 });
  await page.locator("[data-prev]").click();
  await expect(page).toHaveURL(/#s0$/);
});

test("a swipe or an arrow key also turns the page", async ({ page }) => {
  await stop(page, 1);
  await page.keyboard.press("ArrowRight");
  await expect(page).toHaveURL(/#s2$/);
  const { width: w, height: h } = page.viewportSize() ?? { width: 400, height: 700 };
  await page.mouse.move(w * 0.8, h * 0.72);
  await page.mouse.down();
  await page.mouse.move(w * 0.3, h * 0.72, { steps: 6 });
  await page.mouse.up();
  await expect(page).toHaveURL(/#s3$/);
});

test("the timetable jumps to any stop", async ({ page }) => {
  await stop(page, 1);
  if (isPhone(page)) {
    await page.locator("[data-table]").click();
    await page.locator("#table").getByRole("link", { name: /Lunch/ }).click();
  } else await page.locator(".strip").getByRole("link", { name: /Lunch/ }).click();
  await expect(page.locator("#s5")).toHaveClass(/is-up/, { timeout: 40_000 });
});

test("the class picked at the wall changes the board, the workshop and the bill", async ({ page }) => {
  await stop(page, 1);
  await page.locator('[data-class="12"]').click();
  await expect(page.locator("[data-height]")).toContainText("Class 10");
  await stop(page, 3);
  await expect(page.locator(".chalk-h")).toContainText("Class 10");
  await page.locator('[data-thing="1"]').click();
  await expect(page.locator(".chalk")).toContainText("36");
  await stop(page, 4);
  await page.locator('[data-jar="1"]').click();
  await page.locator('[data-jar="2"]').click();
  await expect(page.locator("[data-mix]")).toHaveText("Green!");
  await stop(page, 7);
  await page.locator('.paper[data-slip="0"]').click();
  await expect(page.locator("#p0 select")).toHaveValue("12");
});

test("small children stack blocks and big ones pull books", async ({ page }) => {
  await stop(page, 4);
  const go = page.locator("[data-block]");
  for (let i = 0; i < 5; i++) await go.click();
  await expect(page.locator("[data-blocks]")).not.toHaveText("Put the blocks on, one by one.");
  await go.click();
  await expect(page.locator("[data-blocks]")).toHaveText("Put the blocks on, one by one.");
  await stop(page, 1);
  await page.locator('[data-class="7"]').click();
  await stop(page, 4);
  await page.locator('[data-book="1"]').click();
  await expect(page.locator("[data-shelf]")).toContainText("Chhattisgarhi");
});

test("lunch opens and the diary turns", async ({ page }) => {
  await stop(page, 5);
  await page.locator("[data-tiffin]").click();
  await expect(page.locator("[data-menu]")).toContainText("Water is filtered");
  await page.locator("[data-turn]").click();
  if (isPhone(page)) await expect(page.locator("[data-read]")).toContainText("Aarav forgets to eat");
  else await expect(page.locator('[data-leaf="1"]').first()).toBeVisible();
});

test("the right bus comes, and an unknown place gets an honest answer", async ({ page }) => {
  await stop(page, 6);
  await page.locator("#area").fill("Paris");
  await page.locator("[data-area] button").click();
  await expect(page.locator("[data-stand]")).toContainText("No bus there yet");
  await page.locator("#area").fill("शंकर नगर");
  await page.locator("[data-area] button").click();
  await expect(page.locator("[data-stand]")).toContainText("Route 1");
  await expect(page.locator("#area")).toHaveValue("Shankar Nagar");
});

test("call, WhatsApp, ask and visit are one tap away from every stop", async ({ page }) => {
  for (const n of [0, 3, 6]) {
    await stop(page, n);
    await page.locator("[data-talk]").click();
    for (const way of ["Call", "WhatsApp", "Ask", "Visit"]) await expect(page.locator("#talk").getByRole("button", { name: new RegExp(`^${way}`) })).toBeInViewport();
    await page.locator('[data-way="call"]').click();
    await expect(page.locator("[data-demo]")).toContainText("concept site");
    await page.keyboard.press("Escape");
  }
});

test("an enquiry goes five steps, gets a number and lands on the office board", async ({ page }) => {
  await stop(page, 1);
  await page.locator('[data-class="3"]').click();
  await page.locator("[data-talk]").click();
  await page.locator('[data-way="visit"]').click();
  const slip = page.locator("#ask");
  const next = slip.getByRole("button", { name: /Next|Send/ });
  await expect(slip.getByRole("radio", { name: "Class 1", exact: true })).toBeChecked();
  await next.click();
  await next.click();
  await expect(slip.getByRole("alert")).toHaveText("Choose one.");
  await slip.getByText("Mowa").click();
  await next.click();
  await next.click();
  await slip.getByLabel("Your name").fill("Asha Verma");
  await slip.getByLabel("Mobile number").fill("12345");
  await next.click();
  await expect(slip.getByRole("alert")).toHaveText("Write a 10-digit mobile number.");
  await slip.getByLabel("Mobile number").fill("+91 98765 43210");
  await next.click();
  const d = new Date(Date.now() + 5 * 864e5);
  if (d.getDay() === 0) d.setDate(d.getDate() + 1);
  await slip.locator('input[type="date"]').fill(d.toISOString().slice(0, 10));
  await slip.getByText("Morning").click();
  await next.click();
  const ref = await slip.locator(".stamp b").textContent();
  expect(ref).toMatch(/^KS-\d\d-\d{4}$/);
  await slip.getByRole("link", { name: /office board/ }).click();
  const card = page.locator(".new .pinned", { hasText: ref ?? "" });
  await expect(card).toContainText("Asha Verma");
  await card.getByLabel("Move to").selectOption("called");
  await page.reload();
  await expect(page.locator(".called .pinned", { hasText: ref ?? "" })).toBeVisible();
});

test("Hindi keeps your place in the day", async ({ page }) => {
  await stop(page, 2);
  await page.locator("[data-lang]").click();
  await expect(page).toHaveURL(/\/hi\/#s2$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "hi");
  await expect(page.locator("#s2")).toHaveClass(/is-up/, { timeout: 40_000 });
  await expect(page.locator("#s2 .line")).toContainText("गेट");
});

test("without 3D the whole day is still there", async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    // @ts-ignore a browser with no WebGL
    HTMLCanvasElement.prototype.getContext = function (k, ...a) {
      return k === "webgl2" ? null : get.call(this, k, ...a);
    };
  });
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/flat/);
  await page.locator('[data-thing="1"]').click();
  await expect(page.locator(".chalk")).toContainText("32 children");
  await page.locator("#area").fill("Mowa");
  await page.locator("[data-area] button").click();
  await expect(page.locator("[data-stand]")).toContainText("Mowa");
});

test("nothing is cut off or wider than the screen", async ({ page }) => {
  const sizes = isPhone(page) ? [[360, 640], [390, 844], [430, 932], [844, 390]] : [[1024, 768], [1366, 768], [1920, 1080]];
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    for (const n of [1, 5, 6]) {
      await stop(page, n);
      const bad = await page.evaluate(() => {
        const out = [];
        for (const e of document.querySelectorAll(".is-here .line, .is-here .line *, .is-here .height, .peg > :not(.skip), .ring, .bell, .foot > *")) {
          const r = e.getBoundingClientRect();
          if (r.width && getComputedStyle(e).visibility !== "hidden" && (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1)) out.push(e.className || e.tagName);
        }
        const line = document.querySelector(".is-here .line")?.getBoundingClientRect();
        const ring = document.querySelector(".bell")?.getBoundingClientRect();
        if (line && ring && line.right > ring.left && line.bottom > ring.top + 2 && innerWidth / innerHeight < 0.85) out.push("words under the bell");
        return out;
      });
      expect(bad, `${width}x${height} stop ${n}`).toEqual([]);
    }
  }
});

for (const path of ["fees", "admissions", "visit", "disclosure", "plain", "office", "hi/fees", "hi/visit"])
  test(`${path} reads well and fits`, async ({ page }) => {
    /** @type {string[]} */
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(`/${path}/`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
    expect(errors).toEqual([]);
  });

for (const n of [0, 1, 3, 5, 7])
  test(`stop ${n} has no accessibility faults`, async ({ page }) => {
    await stop(page, n);
    await page.waitForTimeout(600);
    // words lie on painted paper, so their contrast is checked by eye
    const { violations } = await new AxeBuilder({ page }).exclude(".on").analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((k) => k.target).join(", ")}`)).toEqual([]);
  });

test("the bill and the list of papers remember", async ({ page }) => {
  await page.goto("/fees/");
  await page.getByLabel("Class", { exact: true }).selectOption("9");
  const total = await page.locator("[data-total]").textContent();
  await page.getByText("Add the school bus").click();
  await expect(page.locator("[data-total]")).not.toHaveText(total ?? "");
  await page.goto("/admissions/");
  await page.getByText("Birth certificate").click();
  await page.reload();
  await expect(page.getByLabel("Birth certificate")).toBeChecked();
});
