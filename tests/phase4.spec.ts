import { expect, test } from "@playwright/test"

test("ticker strip shows Pune colleges and event categories", async ({
  page,
}) => {
  await page.goto("/")
  const ticker = page.getByTestId("ticker-strip")
  await expect(ticker).toBeVisible()
  await expect(ticker).toContainText("PCCOE")
  await expect(ticker).toContainText("Hackathons")
  await expect(ticker).toContainText("More events coming soon")
})

test("empty feed shows coming-soon placeholder tiles", async ({ page }) => {
  await page.goto("/")
  await expect(
    page.getByText("No events yet — check back soon"),
  ).toBeVisible()
  const tiles = page.getByTestId("coming-soon-tile")
  await expect(tiles).toHaveCount(3)
  await expect(tiles.first()).toContainText("Coming soon")
  // Placeholders are not events: no event card buttons exist.
  await expect(
    page.getByRole("button", { name: /Open full brief for/ }),
  ).toHaveCount(0)
})
