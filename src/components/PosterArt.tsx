import { cn } from "@/lib/utils"

const COMBOS = [
  { bg: "bg-forest", text: "text-sand", blob: "#2d6a4f", blob2: "#7c3aed" },
  { bg: "bg-electric", text: "text-white", blob: "#a78bfa", blob2: "#1b4332" },
  {
    bg: "bg-forest-deep",
    text: "text-sand",
    blob: "#1b4332",
    blob2: "#e9dcc0",
  },
  { bg: "bg-[#5b21b6]", text: "text-white", blob: "#7c3aed", blob2: "#f3ecdd" },
]

function collegeInitials(college: string): string {
  return college
    .split(/[\s,]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
}

/**
 * Designed poster slot. Real posters arrive with approved events; until
 * then every event shows this coloured graphic — never a fake photo.
 */
export function PosterArt({
  eventId,
  type,
  college,
  hasPoster,
  tall = false,
}: {
  eventId: string
  type: string
  college: string
  hasPoster: boolean
  tall?: boolean
}) {
  let hash = 0
  for (let i = 0; i < eventId.length; i++) hash += eventId.charCodeAt(i)
  const combo = COMBOS[hash % COMBOS.length]
  return (
    <div
      className={cn(
        "relative overflow-hidden",
        tall ? "h-52" : "h-36",
        combo.bg,
        combo.text,
      )}
      aria-hidden="true"
    >
      <svg
        className="absolute inset-0 h-full w-full opacity-40"
        preserveAspectRatio="xMidYMid slice"
        viewBox="0 0 400 200"
      >
        <circle cx="330" cy="30" r="90" fill={combo.blob} />
        <circle cx="40" cy="180" r="110" fill={combo.blob2} />
        <circle cx="200" cy="100" r="46" fill={combo.blob} opacity="0.7" />
      </svg>
      <span className="absolute left-4 top-4 rounded-full bg-black/25 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider">
        {type}
      </span>
      {!hasPoster && (
        <span className="absolute right-4 top-4 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-forest">
          Poster coming soon
        </span>
      )}
      <span className="absolute bottom-4 left-4 text-4xl font-bold tracking-tight opacity-90">
        {collegeInitials(college)}
      </span>
    </div>
  )
}
