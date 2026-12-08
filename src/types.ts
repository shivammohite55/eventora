export interface EventItem {
  id: string
  name: string
  college: string
  type: string
  /** YYYY-MM-DD */
  date: string
  /** 24-hour "HH:MM" as stored */
  startTime: string
  /** 24-hour "HH:MM" or null (event then runs 120 minutes) */
  endTime: string | null
  venue: string
  area: string
  /** The 7-second brief */
  brief: string
  description: string
  /** One line per schedule entry, e.g. "09:00 AM — Check-in" */
  schedule: string[]
  benefits: string[]
  /** Fee in rupees; 0 means free */
  feeInr: number
  /** Display label, e.g. "Free" or "₹199 day pass" */
  feeLabel: string
  ticketUrl: string | null
  contact: string
  tags: string[]
  /** 1..5, default 3 — how useful the event is for a student */
  benefitScore: number
  hasPoster: boolean
}

export interface Profile {
  name: string
  college: string
  branch: string
  homeArea: string
  /** Chosen chips plus free-text extras, split on commas */
  interests: string[]
}

export type TimelineKind = "depart" | "travel" | "event" | "break" | "return"

export interface TimelineItem {
  kind: TimelineKind
  /** Minutes from midnight */
  timeMinutes: number
  title: string
  text: string
  eventId?: string
}

export interface BuiltPlan {
  id: string
  title: string
  planDate: string
  profile: Profile
  eventIds: string[]
  droppedIds: string[]
  fitsAll: boolean
  departMinutes: number
  totalTravelMinutes: number
  totalCostInr: number
  totalFeesInr: number
  items: TimelineItem[]
  note: string
  createdAt: string
}

export const INTERESTS = [
  "AI & ML",
  "Coding",
  "Hackathons",
  "Robotics",
  "Design",
  "Startups",
  "Music",
  "Dance",
  "Sports",
  "Photography",
  "Literature",
  "Gaming",
] as const

export const BRANCHES = [
  "Computer Engineering",
  "IT",
  "AI & Data Science",
  "Electronics & Telecom",
  "Mechanical",
  "Civil",
  "Design",
  "Commerce / Management",
  "Other",
] as const
