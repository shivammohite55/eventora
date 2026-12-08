import { expect, type Page } from "@playwright/test"

/**
 * Test-only events. These are NEVER in the production events array — they
 * are seeded into localStorage (key `eventora:test-events:v1`) before the
 * app loads, so the planner can be tested end to end while the production
 * feed stays empty.
 *
 * The three events are on the same day (2026-12-12) and are chosen so the
 * clash path is deterministic:
 * - Hackathon 10:00–12:00, Akurdi (tags Coding, Tech; benefit 4)
 * - Concert 11:00–13:00, Shivajinagar (tags Music; benefit 3) — overlaps
 *   the hackathon, so all three cannot fit in one day.
 * - Workshop 15:00–17:00, Kothrud (tags Design, Coding; benefit 5)
 * For a student interested in Coding + Tech from PCCOE, Akurdi, the best
 * feasible pair is hackathon + workshop; the concert is dropped.
 */
export const TEST_EVENTS = [
  {
    id: "test-hackathon",
    name: "CodeSprint Day-Long Hackathon",
    college: "PCCOE, Akurdi",
    type: "Hackathon",
    date: "2026-12-12",
    startTime: "10:00",
    endTime: "12:00",
    venue: "Main Auditorium",
    area: "Akurdi",
    brief:
      "Build a working prototype in a day with mentors and a prize pool.",
    description:
      "A beginner-friendly day-long build sprint. Teams get a problem statement at the venue, mentor rounds through the day, and demo judging before close.",
    schedule: ["09:00 AM — Check-in & team forming", "10:00 AM — Build sprint begins", "05:00 PM — Demos & prizes"],
    benefits: ["Certificate for every participant", "Direct feedback from industry mentors"],
    feeInr: 0,
    feeLabel: "Free",
    ticketUrl: null,
    contact: "techclub@example.edu",
    tags: ["Coding", "Tech"],
    benefitScore: 4,
    hasPoster: false,
  },
  {
    id: "test-concert",
    name: "Midday Clash Concert",
    college: "COEP Tech, Shivajinagar",
    type: "Music Show",
    date: "2026-12-12",
    startTime: "11:00",
    endTime: "13:00",
    venue: "Main Ground",
    area: "Shivajinagar",
    brief: "The biggest stage shows of the season — group acts and a pro-night.",
    description: "A midday music show with inter-college group acts and a headline set to close.",
    schedule: ["11:00 AM — Gates open", "12:00 PM — Group acts", "12:30 PM — Headline set"],
    benefits: ["See the best college performers in the city"],
    feeInr: 99,
    feeLabel: "₹99 entry",
    ticketUrl: null,
    contact: "music@example.edu",
    tags: ["Music"],
    benefitScore: 3,
    hasPoster: false,
  },
  {
    id: "test-workshop",
    name: "Afternoon Design Sprint",
    college: "MIT-WPU, Kothrud",
    type: "Workshop",
    date: "2026-12-12",
    startTime: "15:00",
    endTime: "17:00",
    venue: "Seminar Hall B",
    area: "Kothrud",
    brief: "Prototype a real product idea in teams and get it critiqued.",
    description: "A working session, not a lecture — you prototype a real product idea in teams and get it critiqued.",
    schedule: ["03:00 PM — Problem framing", "04:00 PM — Prototype build", "05:00 PM — Critique & showcase"],
    benefits: ["A portfolio-ready prototype", "Certificate with hours mentioned"],
    feeInr: 0,
    feeLabel: "Free",
    ticketUrl: null,
    contact: "design@example.edu",
    tags: ["Design", "Coding"],
    benefitScore: 5,
    hasPoster: false,
  },
]

export async function seedEvents(page: Page) {
  await page.addInitScript((events) => {
    localStorage.setItem("eventora:test-events:v1", JSON.stringify(events))
  }, TEST_EVENTS)
}

/** Fill Step 1 of the planner with the standard test student. */
export async function fillStep1(page: Page) {
  await page.getByRole("button", { name: "Plan my day" }).first().click()
  await page.getByLabel("Your name").fill("Aarav Patil")
  await page.getByLabel("Your college").fill("PCCOE, Akurdi")
  await selectByTyping(page, "Branch", "Computer Engineering")
  await selectByTyping(page, "Where do you start your day?", "Akurdi")
  await page.getByRole("button", { name: "Coding", exact: true }).click()
  // There is no "Tech" chip — the live app's 12 interests are AI & ML,
  // Coding, Hackathons, Robotics, Design, Startups, Music, Dance, Sports,
  // Photography, Literature, Gaming. "Tech" goes in as free text, which the
  // planner counts the same way when it matches event tags.
  await page.getByLabel("Anything else? (comma-separated)").fill("Tech")
  await page.getByRole("button", { name: /Show my events/ }).click()
}

/**
 * Pick a Radix Select option by keyboard typeahead + Enter. Mouse-clicking
 * the option is unreliable for the 19-area home list: it flips upward and
 * its first option lands above the viewport, where no click can reach it.
 * Keyboard selection works regardless of dropdown geometry — but only once
 * the options have mounted. Typing before the dropdown renders silently
 * selects the wrong area (flaked once in verification: home came out as
 * Aundh instead of Akurdi), so wait for the option first and verify the
 * trigger shows the chosen value afterwards.
 */
async function selectByTyping(page: Page, label: string, text: string) {
  await page.getByLabel(label).click()
  await page
    .getByRole("option", { name: text })
    .first()
    .waitFor({ state: "visible" })
  // Type slowly: with no delay, Radix's typeahead drops keystrokes after
  // the space in a multi-word value ("Computer Engineering" came out as
  // "Civil" or "Commerce / Management" in a probe — 0/3 at delay 0, 3/3 at
  // delay 60). Verify the trigger afterwards so a wrong pick fails loudly.
  await page.keyboard.type(text, { delay: 60 })
  await page.keyboard.press("Enter")
  await expect(page.getByLabel(label)).toContainText(text)
}

/** Check the pick checkbox for the event with this name. */
export async function checkPick(page: Page, name: string) {
  await page
    .locator("label", { hasText: name })
    .locator('input[type="checkbox"]')
    .check()
}
