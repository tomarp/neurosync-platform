// End-to-end test: run a complete session at 1/100 speed in a real browser.
import { test, expect } from "@playwright/test";

async function answerSurvey(page) {
  const fieldsets = page.locator("fieldset.survey-item");
  const n = await fieldsets.count();
  expect(n).toBeGreaterThan(0);
  for (let i = 0; i < n; i += 1) await fieldsets.nth(i).locator("label.option").first().click();
  await page.getByRole("button", { name: "Submit answers" }).click();
}

test("a full study session is recorded and exportable", async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto("/?speed=0.01");
  await expect(page.getByRole("heading", { name: "New recording" })).toBeVisible();

  // Setup names each missing or invalid field under the field itself.
  await page.getByRole("button", { name: "Record session" }).click();
  await expect(page.locator("#pid-msg")).toContainText("Enter a participant ID");
  await expect(page.locator("#cond-msg")).toContainText("Select the lighting condition");
  await expect(page.getByLabel("Participant ID")).toHaveAttribute("aria-invalid", "true");
  await page.getByLabel("Participant ID").fill("X1");
  await expect(page.locator("#pid-msg")).toBeHidden();
  await page.getByLabel("Lighting condition").selectOption("red");
  await expect(page.locator("#cond-msg")).toBeHidden();
  await page.getByRole("button", { name: "Record session" }).click();
  await expect(page.locator("#pid-msg")).toContainText("Participant IDs look like");

  await page.getByLabel("Participant ID").fill("P99");
  await page.getByRole("button", { name: "Record session" }).click();

  await page.getByRole("button", { name: "Continue" }).click();                    // welcome
  await expect(page.getByRole("heading", { name: "Entry survey" })).toBeVisible();
  await page.getByRole("button", { name: "Submit answers" }).click();             // incomplete survey is refused
  await expect(page.locator("form.survey .form-error")).toContainText("Please answer all questions");
  await answerSurvey(page);

  await expect(page.getByRole("heading", { name: "Acclimation" })).toBeVisible();
  // Operator: pause, resume, then skip the baseline.
  await page.locator(".operator-toggle").click();
  await page.locator('[data-action="pause"]').click();
  await page.locator('[data-action="pause"]').click();
  await expect(page.getByRole("heading", { name: "Eyes-open resting baseline" })).toBeVisible({ timeout: 10_000 });
  await page.locator('[data-action="skip"]').click();
  await page.locator(".operator-toggle").click();

  await page.getByRole("button", { name: /Begin verbal-semantic task/i }).click();
  await expect(page.getByText("Item 1 of 10")).toBeVisible();
  await page.keyboard.press("2");                                                  // respond to trial 1
  await expect(page.getByRole("heading", { name: "Post-task survey 1" })).toBeVisible({ timeout: 30_000 });
  await answerSurvey(page);

  await page.getByRole("button", { name: /Begin visuospatial task/i }).click();
  await page.getByRole("button", { name: "Skip item" }).click();                   // skip trial 1
  await expect(page.getByRole("heading", { name: "Post-task survey 2" })).toBeVisible({ timeout: 30_000 });
  await answerSurvey(page);

  await expect(page.getByRole("heading", { name: "Session complete" })).toBeVisible();
  await expect(page.locator("[data-file]")).toHaveCount(4);
  // Back on the console, the finished session stays in the list and can still be exported.
  await page.getByRole("button", { name: "Back to start" }).click();
  const finished = page.locator("table.sessions tr", { hasText: "P99_" });
  await expect(finished).toContainText("completed");
  const download = page.waitForEvent("download");
  await finished.getByRole("button", { name: "Export" }).click();
  expect((await download).suggestedFilename()).toMatch(/^neurosync_P99_.*\.(json|csv)$/);

  const record = await page.evaluate(() => {
    const key = Object.keys(localStorage).find((k) => k.startsWith("neurosync:session:P99_"));
    return JSON.parse(localStorage.getItem(key));
  });
  expect(record.session.status).toBe("completed");
  expect(record.session.condition).toBe("red");
  expect(record.trials).toHaveLength(20);
  expect(record.trials[0]).toMatchObject({ trial_id: "verbal_01", response_value: "2" });
  expect(record.trials[10]).toMatchObject({ trial_id: "visual_01", outcome: "skipped" });
  expect(Object.keys(record.surveys).sort()).toEqual(["survey_post_task1", "survey_post_task2", "survey_pre_experiment"]);
  expect(Object.keys(record.surveys.survey_post_task1.answers)).toHaveLength(21);

  const types = record.events.map((e) => e.type);
  for (const t of ["session_start", "setup", "operator_pause", "operator_resume", "operator_skip", "response", "survey_submit", "session_end"]) {
    expect(types).toContain(t);
  }
  const started = record.events.filter((e) => e.type === "stage_start").map((e) => e.stage);
  expect(started).toEqual(["welcome", "survey_pre_experiment", "acclimation", "baseline", "task1", "survey_post_task1", "task2", "survey_post_task2", "finish"]);
  const skipped = record.events.find((e) => e.type === "stage_end" && e.stage === "baseline");
  expect(skipped.detail.outcome).toBe("skipped");
  // Monotonic times never decrease.
  const t = record.events.map((e) => e.t_ms);
  expect(t).toEqual([...t].sort((a, b) => a - b));
});

test("an unfinished session can be resumed after a reload", async ({ page }) => {
  page.on("dialog", (dialog) => dialog.accept()); // the app asks before leaving a running session
  await page.goto("/?speed=0.01");
  await page.getByLabel("Participant ID").fill("P98");
  await page.getByLabel("Lighting condition").selectOption("blue");
  await page.getByRole("button", { name: "Record session" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: "Entry survey" })).toBeVisible();
  await page.goto("/?speed=0.01");
  const row = page.locator("table.sessions tr", { hasText: "P98_" });
  await expect(row).toContainText("stage");
  await expect(page.locator("#console .resume")).toContainText("1 unfinished recording");
  // Recordings jumps to the list of recorded sessions.
  await page.locator(".console__recordings").click();
  await expect(page.locator("#recordings h2")).toBeInViewport();
  await row.getByRole("button", { name: "Resume" }).click();
  await expect(page.getByRole("heading", { name: "Entry survey" })).toBeVisible();
  const types = await page.evaluate(() => {
    const key = Object.keys(localStorage).find((k) => k.startsWith("neurosync:session:P98_"));
    return JSON.parse(localStorage.getItem(key)).events.map((e) => e.type);
  });
  expect(types).toContain("session_resume");
});

test("the project page is the landing page and the header toggles between project and platform", async ({ page }) => {
  await page.goto("/");
  // The header holds only the logo (a link to the project page) and the two page buttons.
  await expect(page.locator(".nav a, .nav button")).toHaveCount(3);
  await expect(page.locator(".page-toggle a")).toHaveCount(2);
  await expect(page.getByRole("link", { name: "NEUROSYNC, project page" })).toBeVisible();
  await expect(page.locator(".page-toggle__item.is-active")).toHaveText("Project");
  await expect(page.getByRole("heading", { name: "One visit, seven steps, one fixed order" })).toBeVisible();
  // Session explorer: lighting switch and phase details.
  await page.getByRole("button", { name: "Blue" }).click();
  await expect(page.locator(".light-info")).toContainText("4359 K");
  await page.getByRole("tab", { name: /Block 2/ }).click();
  await expect(page.locator(".phase-detail")).toContainText("visual illusions");
  await expect(page.locator(".phase-detail")).toContainText("40 Hz");
  await expect(page.locator(".site-footer")).toContainText("University of Perugia");
  await expect(page.locator(".site-footer")).toContainText("101073357");
  await expect(page.locator(".site-footer")).not.toContainText("Denmark");
  await expect(page.locator("body")).not.toContainText("@unipg.it");
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
  await expect(page.locator(".site-footer .contact a")).toHaveCount(4);
  await page.locator(".page-toggle").getByRole("link", { name: "Platform" }).click();
  await expect(page).toHaveURL(/#\/platform$/);
  await expect(page.getByRole("heading", { name: "New recording" })).toBeVisible();
  await expect(page.locator(".page-toggle__item.is-active")).toHaveText("Platform");
  // Platform: new recording, recorded sessions and details are three stacked panels.
  await expect(page.locator("main > .sheet")).toHaveCount(3);
  await page.locator(".console__details").click();
  await expect(page.getByRole("heading", { name: "Protocol and operating notes" })).toBeInViewport();
  await page.locator(".page-toggle").getByRole("link", { name: "Project" }).click();
  await expect(page.locator(".page-toggle__item.is-active")).toHaveText("Project");
});

test("output cards carry a citation that copies to the clipboard", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await expect(page.locator(".output .output__cite")).toHaveCount(4);
  await page.getByRole("button", { name: "Copy citation for the dataset" }).click();
  await expect(page.locator(".output .copy.is-done")).toHaveCount(1);
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain("https://doi.org/10.5281/zenodo.20733804");
});

test("a demo can be left at any time", async ({ page }) => {
  await page.goto("/#/platform");
  await page.getByRole("button", { name: "Quick demo" }).click();
  await expect(page.locator(".demo-exit")).toBeVisible();
  await expect(page.locator(".run-controls .fs-corner")).toBeVisible();
  await expect(page.locator(".run-controls button")).toHaveText(["Exit demo", /full screen/i]);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: "Entry survey" })).toBeVisible();
  await page.getByRole("button", { name: "Exit demo" }).click();
  await expect(page.getByRole("heading", { name: "New recording" })).toBeVisible();
  await expect(page.locator("table.sessions")).toHaveCount(0);
  const stored = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("neurosync:session:")).length);
  expect(stored).toBe(0);
});

test("the section tracker follows the reader", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator(".tracker__item")).toHaveCount(9);
  await expect(page.locator(".tracker__item").first()).toHaveText("Overview");   // names only, no numbering
  // Sections stack: a section that has been read stays in place while the next one slides over it.
  await expect(page.locator("main > .sheet")).toHaveCount(9);
  await expect(page.locator("#data .aligned__lane")).toHaveCount(4);
  await expect(page.locator("#data .viz")).toHaveCount(4);
  await page.locator(".tracker").getByRole("button", { name: /Session/ }).click();
  await expect(page.locator('.tracker__item[aria-current="location"]')).toContainText("Session");
  // Deep link from the footer opens the team section.
  await page.goto("/#/project/team");
  await expect(page.locator('.tracker__item[aria-current="location"]')).toContainText("Team");
  // Phones: a floating pill with a section menu.
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/");
  await page.evaluate(() => scrollTo(0, document.getElementById("publications").getBoundingClientRect().top + scrollY));
  await expect(page.locator(".pill__label")).toHaveText("Publications");
  await page.locator(".pill__btn").click();
  await page.locator(".pill__menu").getByRole("button", { name: /Method/ }).click();
  await expect(page.locator(".pill__label")).toHaveText("Method");
  await expect(page.locator(".pill__menu")).toBeHidden();
});

test("page screenshots for review", async ({ page }) => {
  for (const [name, url, width] of [["project-desktop", "/", 1440], ["platform-desktop", "/#/platform", 1440], ["project-mobile", "/", 390], ["platform-mobile", "/#/platform", 390]]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(url);
    await page.locator(".site-footer").waitFor();
    await page.waitForLoadState("networkidle");
    await page.screenshot({ path: `screenshots/${name}.png`, fullPage: true });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `${name} is wider than the screen`).toBeLessThanOrEqual(0);
  }
  // The tracker in use: the rail on a wide screen, the open section menu on a phone.
  await page.setViewportSize({ width: 1680, height: 950 });
  await page.goto("/#/project/session");
  await page.locator(".tracker").hover();
  await page.screenshot({ path: "screenshots/tracker-desktop.png" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#/project/data");
  await page.locator(".pill__btn").click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: "screenshots/tracker-mobile.png" });
  // The data section: streams on one timeline and the stream cards.
  for (const [name, width, height] of [["data-desktop", 1440, 1100], ["data-mobile", 390, 1400]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await page.locator(".site-footer").waitFor();
    await page.evaluate(() => scrollTo(0, document.getElementById("data").getBoundingClientRect().top + scrollY));
    await page.waitForTimeout(600);
    await page.screenshot({ path: `screenshots/${name}.png` });
  }
  // Stacked sections, half-way through a transition.
  for (const [name, width, height] of [["stack-desktop", 1440, 900], ["stack-mobile", 390, 844]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await page.locator(".site-footer").waitFor();
    await page.evaluate(() => scrollTo(0, document.getElementById("session").getBoundingClientRect().top + scrollY - innerHeight * 0.5));
    await page.waitForTimeout(400);
    await page.screenshot({ path: `screenshots/${name}.png` });
  }
  // The recordings panel with an unfinished session.
  await page.setViewportSize({ width: 1440, height: 900 });
  page.on("dialog", (dialog) => dialog.accept());
  await page.goto("/?speed=0.01#/platform");
  await page.getByLabel("Participant ID").fill("P90");
  await page.getByLabel("Lighting condition").selectOption("blue");
  await page.getByRole("button", { name: "Record session" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.goto("/#/platform");
  await page.locator(".console__recordings").click();
  await page.waitForTimeout(800);
  await page.screenshot({ path: "screenshots/recordings.png" });
  await page.evaluate(() => scrollTo(0, 0));
  // A demo in progress, with its exit button.
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/#/platform");
  await page.getByRole("button", { name: "Quick demo" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.locator("fieldset.survey-item").first().waitFor();
  await page.screenshot({ path: "screenshots/demo.png" });
});
