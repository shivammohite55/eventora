import { expect, test } from "@playwright/test"
import { checkPick, fillStep1, seedEvents } from "./helpers"

test("feed shows seeded events and filters work", async ({ page }) => {
  await seedEvents(page)
  await page.goto("/")

  await expect(page.getByText("3 of 3 events · soonest first")).toBeVisible()
  await expect(
    page.getByRole("button", { name: /Open full brief for/ }),
  ).toHaveCount(3)

  // Search narrows to the hackathon.
  await page.getByLabel("Search").fill("hackathon")
  await expect(
    page.getByRole("button", { name: /Open full brief for/ }),
  ).toHaveCount(1)
  await expect(page.getByText("1 of 3 events · soonest first")).toBeVisible()

  // Clearing the search and filtering by type narrows to the workshop.
  await page.getByLabel("Search").fill("")
  await page.getByLabel("Event type").click()
  await page.getByRole("option", { name: "Workshop" }).click()
  await expect(
    page.getByRole("button", { name: /Open full brief for/ }),
  ).toHaveCount(1)
  await expect(
    page.getByText("Afternoon Design Sprint"),
  ).toBeVisible()

  // Clear all filters restores the full feed.
  await page.getByRole("button", { name: "Clear all filters" }).click()
  await expect(
    page.getByRole("button", { name: /Open full brief for/ }),
  ).toHaveCount(3)
})

test("feed is empty without a seed", async ({ page }) => {
  await page.goto("/")
  await expect(
    page.getByText("No events yet — check back soon"),
  ).toBeVisible()
  await expect(
    page.getByRole("button", { name: /Open full brief for/ }),
  ).toHaveCount(0)
})

test("event detail shows the full brief and seeds the planner", async ({
  page,
}) => {
  await seedEvents(page)
  await page.goto("/")
  await page
    .getByRole("button", { name: "Open full brief for CodeSprint Day-Long Hackathon" })
    .click()

  await expect(
    page.getByRole("heading", { name: "CodeSprint Day-Long Hackathon" }),
  ).toBeVisible()
  await expect(page.getByText("The 7-second brief")).toBeVisible()
  await expect(page.getByText("How the day flows")).toBeVisible()
  await expect(page.getByText("What you get out of it")).toBeVisible()
  await expect(page.getByText("Fee: Free")).toBeVisible()

  await page.getByRole("button", { name: "Plan my day around this" }).click()
  await expect(
    page.getByRole("heading", { name: "Plan my day" }),
  ).toBeVisible()
  // The detail seeds the planner with the event's date.
  await expect(page.getByLabel("Your name")).toBeVisible()
})

test("planner builds a fitting day plan and saves it to My Plans", async ({
  page,
}) => {
  await seedEvents(page)
  await page.goto("/")
  await fillStep1(page)

  // Step 2 — pick the hackathon and the workshop, which fit together.
  await expect(
    page.getByRole("heading", { name: "Step 2 — Pick your events" }),
  ).toBeVisible()
  await page.getByLabel("Day you want to plan").fill("2026-12-12")
  // Ranked by usefulness: hackathon first, then workshop, then concert.
  const pickLabels = page.locator('label:has(input[type="checkbox"])')
  await expect(pickLabels.first()).toContainText("CodeSprint Day-Long Hackathon")
  await checkPick(page, "CodeSprint Day-Long Hackathon")
  await checkPick(page, "Afternoon Design Sprint")
  await page.getByRole("button", { name: /Build my day plan/ }).click()

  // Step 3 — everything fits: departure, travel, a break, totals.
  await expect(
    page.getByText("Everything you picked fits into this day."),
  ).toBeVisible()
  const timeline = page.getByTestId("timeline")
  await expect(timeline).toContainText("Leave from home (Akurdi)")
  await expect(timeline).toContainText("CodeSprint Day-Long Hackathon")
  await expect(timeline).toContainText("Afternoon Design Sprint")
  await expect(timeline).toContainText(/Coffee \d+ min break/)
  // The break-branch travel leg is timestamped at the latest departure, so
  // the arrival shown must match it (departure + travel = next start).
  await expect(timeline).toContainText("You reach by 3:00 PM")
  await expect(page.getByText(/min travelling/)).toBeVisible()
  await expect(page.getByText(/estimated travel cost/)).toBeVisible()

  // Save the plan and reopen it from My Plans.
  await expect(page.getByLabel("Name this plan")).toHaveValue(
    "My day — Sat, 12 Dec, 2026",
  )
  await page.getByRole("button", { name: "Save this plan" }).click()
  await expect(
    page.getByText("Saved! Find it any time under My Plans."),
  ).toBeVisible()
  await expect(
    page.getByRole("heading", { name: "My Plans" }),
  ).toBeVisible({ timeout: 5000 })
  await page
    .getByRole("button", { name: "Open plan My day — Sat, 12 Dec, 2026" })
    .click()
  await expect(page.getByText(/Planned for Aarav Patil/)).toBeVisible()
  await expect(
    page.getByTestId("timeline"),
  ).toContainText("CodeSprint Day-Long Hackathon")
})

test("clash path keeps the best two and lists the dropped event", async ({
  page,
}) => {
  await seedEvents(page)
  await page.goto("/")
  await fillStep1(page)

  await page.getByLabel("Day you want to plan").fill("2026-12-12")
  await checkPick(page, "CodeSprint Day-Long Hackathon")
  await checkPick(page, "Midday Clash Concert")
  await checkPick(page, "Afternoon Design Sprint")
  await page.getByRole("button", { name: /Build my day plan/ }).click()

  await expect(
    page.getByText("Not everything fits in one day"),
  ).toBeVisible()
  // The concert is dropped; the hackathon + workshop are kept.
  await expect(page.getByTestId("dropped")).toContainText(
    "Midday Clash Concert",
  )
  const timeline = page.getByTestId("timeline")
  await expect(timeline).toContainText("CodeSprint Day-Long Hackathon")
  await expect(timeline).toContainText("Afternoon Design Sprint")
  await expect(timeline).not.toContainText("Midday Clash Concert")
})

test("a saved plan can be deleted from My Plans", async ({ page }) => {
  await seedEvents(page)
  await page.goto("/")
  await fillStep1(page)
  await page.getByLabel("Day you want to plan").fill("2026-12-12")
  await checkPick(page, "CodeSprint Day-Long Hackathon")
  await page.getByRole("button", { name: /Build my day plan/ }).click()
  await page.getByRole("button", { name: "Save this plan" }).click()
  await expect(
    page.getByRole("heading", { name: "My Plans" }),
  ).toBeVisible({ timeout: 5000 })

  await page
    .getByRole("button", { name: "Delete plan My day — Sat, 12 Dec, 2026" })
    .click()
  await expect(page.getByText("Delete this plan for good?")).toBeVisible()
  await page.getByRole("button", { name: "Delete", exact: true }).click()
  await expect(page.getByText("No plans yet")).toBeVisible()
})
