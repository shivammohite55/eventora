import { AtSign, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

const FORM_FIELDS = [
  "Event name, college and organising team",
  "Event poster (image upload)",
  "Date, start & end time, and venue",
  "Event type and a short description",
  "Fee or ticket link, and a contact name, email & phone",
]

export function SubmitPage() {
  return (
    <div className="pt-10">
      <h1 className="text-4xl font-bold">Submit an event</h1>
      <p className="mt-3 max-w-2xl text-lg text-forest/80">
        Running a fest, hackathon, workshop or talk at your college? Send it
        in — approved events appear in the feed with their poster and a
        7-second brief, and students can plan their day around them.
      </p>

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardContent className="flex flex-col gap-4 p-6">
            <h2 className="text-2xl font-bold">
              The submission form is on its way
            </h2>
            <p className="leading-relaxed text-forest/80">
              The Google Form for event submissions isn&apos;t live yet — this
              is where its button will sit. Until then, the fastest way in is
              a DM: send the poster, event name, college, date and time,
              venue, and a contact to the Instagram page.
            </p>
            <Button
              asChild
              className="w-fit rounded-full bg-electric font-semibold text-white hover:bg-electric-deep"
            >
              <a
                href="https://www.instagram.com/openforall26"
                target="_blank"
                rel="noreferrer"
              >
                <AtSign data-icon="inline-start" aria-hidden="true" />
                Message @openforall26
              </a>
            </Button>
            <p className="text-sm text-forest/60">
              The Google Form isn&apos;t live yet — this page will link to it
              once it&apos;s ready.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex flex-col gap-4 p-6">
            <h2 className="text-2xl font-bold">What the form will ask for</h2>
            <ul className="flex flex-col gap-2">
              {FORM_FIELDS.map((f) => (
                <li key={f} className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="grid size-6 shrink-0 place-items-center rounded-full bg-forest/10 text-forest"
                  >
                    <Check className="size-4" />
                  </span>
                  <span className="pt-0.5">{f}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-4">
        <CardContent className="flex flex-col gap-2 p-6">
          <h2 className="text-xl font-bold">Good to know</h2>
          <ul className="flex flex-col gap-2 text-forest/80">
            <li className="flex items-start gap-3">
              <Check
                className="mt-0.5 size-5 shrink-0 text-forest"
                aria-hidden="true"
              />
              Every submission is reviewed before it appears in the feed.
            </li>
            <li className="flex items-start gap-3">
              <Check
                className="mt-0.5 size-5 shrink-0 text-forest"
                aria-hidden="true"
              />
              If it&apos;s not approved, you&apos;ll hear back with the
              reason on the contact you share.
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
