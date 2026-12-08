/** "HH:MM" (24-hour) to minutes from midnight. */
export function timeToMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number)
  return h * 60 + m
}

/** Minutes from midnight to "HH:MM" (24-hour). */
export function minutesToTime(min: number): string {
  const total = ((min % 1440) + 1440) % 1440
  const h = Math.floor(total / 60)
  const m = total % 60
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`
}

/** A "HH:MM" string or a minute count to 12-hour clock, e.g. "9:00 AM". */
export function formatTime12(t: string | number): string {
  const min = typeof t === "string" ? timeToMinutes(t) : t
  const h24 = Math.floor(min / 60) % 24
  const m = ((min % 60) + 60) % 60
  const ap = h24 >= 12 ? "PM" : "AM"
  const h = h24 % 12 === 0 ? 12 : h24 % 12
  return `${h}:${String(m).padStart(2, "0")} ${ap}`
}

/** "2026-12-12" to "SAT, 12 DEC". */
export function formatDateShort(iso: string): string {
  const d = new Date(`${iso}T00:00:00`)
  const wd = d
    .toLocaleDateString("en-IN", { weekday: "short" })
    .toUpperCase()
  const mon = d.toLocaleDateString("en-IN", { month: "short" }).toUpperCase()
  return `${wd}, ${d.getDate()} ${mon}`
}

/** "2026-12-12" to "Sat, 12 Dec 2026". */
export function formatDateLong(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

export function todayIso(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`
}

export function addDaysIso(iso: string, n: number): string {
  const d = new Date(`${iso}T00:00:00`)
  d.setDate(d.getDate() + n)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`
}
