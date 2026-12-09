import { expect, test } from "@playwright/test"

/**
 * The sign-in page, with no Supabase project connected (this environment
 * has no VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY set, so the app runs
 * with the localStorage fallback). The page must still be reachable and
 * must say plainly that accounts aren't connected yet — no fake sign-in
 * form, no dead end.
 */
test("sign-in view is reachable and explains accounts are not connected", async ({
  page,
}) => {
  await page.goto("/")

  await page.getByRole("button", { name: "Sign in" }).first().click()
  await expect(
    page.getByRole("heading", { name: "Sign in" }),
  ).toBeVisible()
  await expect(
    page.getByText("Accounts aren't connected yet."),
  ).toBeVisible()
  await expect(
    page.getByText(/your plans save on this device instead/),
  ).toBeVisible()
  // No email/password form is offered while there is no backend to
  // sign into.
  await expect(page.getByLabel("Email")).toHaveCount(0)
})
