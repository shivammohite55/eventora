/**
 * Pune areas and the rough area-grid travel estimates.
 *
 * Travel times and costs are ESTIMATES based on distance between areas —
 * never live routing or live fares. The formulas are the ones the live
 * Eventora app uses; AREA_XY holds approximate straight-line offsets
 * (east, north) in kilometres from Shivajinagar.
 */
export const PUNE_AREAS = [
  "Akurdi",
  "Ravet",
  "Pimpri",
  "Chinchwad",
  "Hinjawadi",
  "Baner",
  "Aundh",
  "Kothrud",
  "Shivajinagar",
  "Camp",
  "Koregaon Park",
  "Viman Nagar",
  "Kharadi",
  "Wagholi",
  "Hadapsar",
  "Katraj",
  "Lavale",
  "Talegaon",
  "Other Pune",
] as const

/** (east, north) kilometres from Shivajinagar. "Other Pune" is deliberately
 * absent: it falls into the unknown-area estimate below. */
export const AREA_XY: Record<string, [number, number]> = {
  Shivajinagar: [0, 0],
  Camp: [2.5, -1],
  "Koregaon Park": [3.5, 0.5],
  "Viman Nagar": [7, 2],
  Kharadi: [10, 2.5],
  Wagholi: [13, 3],
  Hadapsar: [6, -3.5],
  Katraj: [-1, -7],
  Lavale: [-9, 4],
  Talegaon: [-18, 8],
  Akurdi: [-13, 9],
  Ravet: [-11, 8],
  Pimpri: [-11, 7],
  Chinchwad: [-9, 6],
  Hinjawadi: [-12, 3],
  Baner: [-6, 3],
  Aundh: [-4, 2],
  Kothrud: [-6, -2],
}

export interface TravelEstimate {
  minutes: number
  /** Approximate road kilometres; 0 when not estimated */
  km: number
  costInr: number
  mode: string
  rough: boolean
}

export function travelBetween(from: string, to: string): TravelEstimate {
  const a = AREA_XY[from]
  const b = AREA_XY[to]
  if (from && from === to) {
    return { minutes: 10, km: 0, costInr: 30, mode: "Auto / walk", rough: false }
  }
  if (!a || !b) {
    return {
      minutes: 30,
      km: 0,
      costInr: 150,
      mode: "Auto / cab (est.)",
      rough: true,
    }
  }
  const km = Math.hypot(a[0] - b[0], a[1] - b[1]) * 1.25
  if (km <= 1.2) {
    return {
      minutes: Math.max(6, Math.round(km * 12)),
      km: Math.round(km * 10) / 10,
      costInr: 0,
      mode: "Walk",
      rough: false,
    }
  }
  return {
    minutes: Math.round(8 + km * 4.2),
    km: Math.round(km * 10) / 10,
    costInr: Math.round((40 + km * 15) / 5) * 5,
    mode: "Auto / cab (est.)",
    rough: false,
  }
}
