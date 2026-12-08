import { expect, test } from "@playwright/test"

/**
 * With reduced motion on, the hero must render with no entrance animation:
 * no element starts at opacity 0, and nothing carries an inline transform
 * from the animation engine. The Reveal gate renders a plain div instead
 * of the animated one.
 */
test("hero renders without entrance animation under reduced motion", async ({
  page,
}) => {
  await page.goto("/")

  const reduced = await page.evaluate(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  )
  expect(reduced).toBe(true)

  await expect(
    page.getByRole("heading", {
      name: "Every event worth your day, planned into it.",
    }),
  ).toBeVisible()

  const heroOpacity = await page
    .locator("h1")
    .evaluate((el) => getComputedStyle(el).opacity)
  expect(heroOpacity).toBe("1")

  const animatedInlineStyles = await page.evaluate(
    () =>
      document.querySelectorAll('[style*="opacity"], [style*="transform"]')
        .length,
  )
  expect(animatedInlineStyles).toBe(0)
})
