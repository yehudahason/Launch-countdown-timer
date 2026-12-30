import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { existsSync } from "node:fs";
import { resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import axe from "axe-core";

const dist = fileURLToPath(new URL("../../dist/", import.meta.url));
const base = "http://countdown.test/Launch-countdown-timer/";
const initialTime = new Date("2026-01-01T00:00:00Z");
let browser;

before(async () => {
  browser = await chromium.launch();
});

after(async () => {
  await browser?.close();
});

async function open(t, options = {}) {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    ...options,
  });
  t.after(() => page.close());
  // Test the actual deployed assets without a separate server.
  await page.route("**/*", async (route) => {
    const url = route.request().url();
    if (!url.startsWith(base)) return route.abort();
    const relative = new URL(url).pathname.slice(new URL(base).pathname.length);
    const path = resolve(dist, relative || "index.html");
    if (!path.startsWith(resolve(dist) + sep) || !existsSync(path)) {
      return route.fulfill({ status: 404, body: "Not found" });
    }
    return route.fulfill({ path });
  });
  await page.clock.install({ time: initialTime });
  await page.clock.pauseAt(new Date(initialTime.getTime() + 1000));
  await page.goto(base);
  await page.getByRole("button", { name: "Timer settings" }).waitFor();
  return page;
}

const settingsButton = (page) => page.locator('button[aria-controls="timer-settings"]');
const dialog = (page) => page.getByRole("dialog", { name: "Timer settings" });
const field = (page, name) => page.getByRole("spinbutton", { name, exact: true });
const applyButton = (page) => page.getByRole("button", { name: "Apply" });
const timer = (page) => page.getByRole("timer", { name: "Time remaining" });
const status = (page) => page.getByRole("status");

async function focused(locator) {
  return locator.evaluate((element) => document.activeElement === element);
}

async function setDuration(page, duration) {
  await settingsButton(page).click();
  for (const [label, value] of Object.entries(duration)) {
    await field(page, label).fill(String(value));
  }
  await applyButton(page).click();
}

async function expectTime(page, value) {
  await timer(page).locator(".sr-only").filter({ hasText: value }).waitFor({
    state: "attached",
  });
  assert.equal(await timer(page).locator(".sr-only").textContent(), value);
}

test("initial countdown exposes one readable value instead of flip-card duplicates", async (t) => {
  const page = await open(t);
  await expectTime(page, "9 days, 0 hours, 0 minutes, 0 seconds");
  assert.equal(await timer(page).getAttribute("aria-live"), "off");
  assert.equal(await timer(page).locator('[aria-hidden="true"]').count(), 4);
  assert.equal(await dialog(page).count(), 0);
  await page.clock.runFor(1000);
  await expectTime(page, "8 days, 23 hours, 59 minutes, 59 seconds");
});

test("settings are keyboard accessible, trap focus, and restore it on Escape", async (t) => {
  const page = await open(t);
  await page.keyboard.press("Tab");
  assert.ok(await focused(settingsButton(page)));
  assert.equal(await settingsButton(page).evaluate(el => getComputedStyle(el).outlineStyle), "solid");
  await page.keyboard.press("Enter");
  await dialog(page).waitFor();
  assert.equal(await settingsButton(page).getAttribute("aria-expanded"), "true");
  assert.ok(await focused(field(page, "Days")));
  assert.equal(await page.locator("footer a").evaluate(el => {
    el.focus();
    return document.activeElement === el;
  }), false);

  for (const label of ["Hours", "Minutes", "Seconds"]) {
    await page.keyboard.press("Tab");
    assert.ok(await focused(field(page, label)));
  }
  await page.keyboard.press("Tab");
  assert.ok(await focused(page.getByRole("checkbox", { name: "Reduce motion" })));
  await page.keyboard.press("Tab");
  assert.ok(await focused(applyButton(page)));
  await page.keyboard.press("Tab");
  assert.ok(await focused(field(page, "Days")));
  await page.keyboard.press("Shift+Tab");
  assert.ok(await focused(applyButton(page)));
  await page.keyboard.press("Escape");
  await dialog(page).waitFor({ state: "hidden" });
  assert.ok(await focused(settingsButton(page)));
  assert.equal(await settingsButton(page).getAttribute("aria-expanded"), "false");
  await page.keyboard.press("Tab");
  assert.ok(await focused(page.getByRole("link", { name: "@Yehuda Hason" })));
});

test("keyboard Apply starts a new countdown, zero announces launch, and restart works", async (t) => {
  const page = await open(t, { reducedMotion: "reduce" });
  await settingsButton(page).focus();
  await page.keyboard.press("Space");
  await dialog(page).waitFor();
  await field(page, "Days").fill("0");
  await field(page, "Seconds").fill("2");
  await field(page, "Seconds").press("Enter");
  await dialog(page).waitFor({ state: "hidden" });
  assert.ok(await focused(settingsButton(page)));
  await expectTime(page, "0 days, 0 hours, 0 minutes, 2 seconds");
  await page.clock.runFor(1000);
  await expectTime(page, "0 days, 0 hours, 0 minutes, 1 second");
  await page.clock.runFor(1000);
  await expectTime(page, "0 days, 0 hours, 0 minutes, 0 seconds");
  assert.equal(await status(page).textContent(), "We've launched!");
  assert.equal(await page.locator('img[src$="BigBang.gif"]').count(), 0);
  assert.equal(await page.locator(".animate-flip-top, .animate-flip-bottom").count(), 0);

  await setDuration(page, { Seconds: 5 });
  await expectTime(page, "0 days, 0 hours, 0 minutes, 5 seconds");
  assert.equal(await status(page).textContent(), "");
});

test("backdrop dismissal and invalid values do not restart the timer", async (t) => {
  const page = await open(t);
  await settingsButton(page).click();
  await dialog(page).waitFor();
  await field(page, "Days").fill("31");
  await applyButton(page).click();
  assert.ok(await dialog(page).isVisible());
  assert.equal(await field(page, "Days").evaluate(el => el.validity.rangeOverflow), true);
  await page.mouse.click(10, 10);
  await dialog(page).waitFor({ state: "hidden" });
  assert.ok(await focused(settingsButton(page)));
  await expectTime(page, "9 days, 0 hours, 0 minutes, 0 seconds");
});

test("default launch animation is preserved and motion preference changes are respected", async (t) => {
  const page = await open(t, { reducedMotion: "no-preference" });
  await setDuration(page, { Days: 0, Seconds: 0 });
  await page.locator('img[src$="BigBang.gif"]').waitFor();
  assert.equal(await status(page).textContent(), "We've launched!");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.locator('img[src$="BigBang.gif"]').waitFor({ state: "detached" });
  assert.equal(await status(page).textContent(), "We've launched!");
});

test("the settings motion control stops animation independently of the timer", async (t) => {
  const page = await open(t, { reducedMotion: "no-preference" });
  await setDuration(page, { Days: 0, Seconds: 0 });
  await page.locator('img[src$="BigBang.gif"]').waitFor();
  await settingsButton(page).click();
  await page.getByRole("checkbox", { name: "Reduce motion" }).check();
  await page.keyboard.press("Escape");
  await page.locator('img[src$="BigBang.gif"]').waitFor({ state: "detached" });
  assert.equal(await status(page).textContent(), "We've launched!");
  await setDuration(page, { Seconds: 2 });
  await page.clock.runFor(1000);
  await expectTime(page, "0 days, 0 hours, 0 minutes, 1 second");
  assert.equal(await page.locator(".animate-flip-top, .animate-flip-bottom").count(), 0);
});

test("the timer catches up after delayed interval ticks", async (t) => {
  const page = await open(t);
  await setDuration(page, { Days: 0, Seconds: 12 });
  await page.clock.fastForward(8000);
  await expectTime(page, "0 days, 0 hours, 0 minutes, 4 seconds");
  await page.clock.fastForward(30000);
  await expectTime(page, "0 days, 0 hours, 0 minutes, 0 seconds");
});

test("responsive design and settings remain within the viewport", async (t) => {
  const page = await open(t);
  for (const [width, height] of [[320, 568], [375, 667], [667, 320], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await settingsButton(page).click();
    await dialog(page).waitFor();
    const rect = await dialog(page).boundingBox();
    assert.ok(rect.x >= 0 && rect.y >= 0);
    assert.ok(rect.x + rect.width <= width + 1);
    assert.ok(rect.y + rect.height <= height + 1);
    await page.keyboard.press("Escape");
  }
});

test("axe WCAG A/AA checks on the countdown and settings dialog", async (t) => {
  const page = await open(t);
  await page.evaluate(axe.source);
  for (const showSettings of [false, true]) {
    if (showSettings) await settingsButton(page).click();
    const results = await page.evaluate(() =>
      window.axe.run({
        runOnly: {
          type: "tag",
          values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
        },
      }),
    );
    assert.deepEqual(
      results.violations.map(({ id, nodes }) => ({ id, nodes: nodes.map(node => node.target) })),
      [],
    );
  }
});
