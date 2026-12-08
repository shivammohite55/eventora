import { useReducedMotion } from "motion/react"
import { BlurFade } from "./ui/blur-fade"

/**
 * Entrance reveal for the hero and section headings. Motion is the single
 * animation engine; when the visitor prefers reduced motion, the content
 * renders with no movement at all — plain div, opacity already 1.
 */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode
  className?: string
  delay?: number
}) {
  const reduce = useReducedMotion()
  if (reduce) {
    return <div className={className}>{children}</div>
  }
  return (
    <BlurFade className={className} delay={delay} direction="up" inView>
      {children}
    </BlurFade>
  )
}
