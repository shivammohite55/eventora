import { expect, test } from "@playwright/test"
import { fillStep1, seedEvents } from "./helpers"

test("home has no horizontal overflow and the planner works on mobile", async ({
  page,
}) => {
  await seedEvents(page)
  await page.goto("/")

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(overflow).toBe(0)

  await fillStep1(page)
  await expect(
    page.getByRole("heading", { name: "Step 2 — Pick your events" }),
  ).toBeVisible()
  await page.getByLabel("Day you want to plan").fill("2026-12-12")
  await expect(
    page.getByText("CodeSprint Day-Long Hackathon"),
  ).toBeVisible()

  const overflowAfter = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(overflowAfter).toBe(0)
})

test("empty feed is usable on mobile", async ({ page }) => {
  await page.goto("/")
  await expect(
    page.getByText("No events yet — check back soon"),
  ).toBeVisible()
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(overflow).toBe(0)

  await page
    .locator("section", { hasText: "No events yet" })
    .getByRole("button", { name: "Submit an event" })
    .click()
  await expect(
    page.getByRole("heading", { name: "Submit an event" }),
  ).toBeVisible()
})
