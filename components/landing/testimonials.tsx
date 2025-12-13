import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Star } from "lucide-react"

const testimonials = [
  {
    name: "Sarah Chen",
    role: "Software Engineer",
    company: "Hired at Google",
    content:
      "ResumeAI helped me land my dream job at Google. The AI understood exactly what tech recruiters look for and crafted my experience perfectly.",
    avatar: "/professional-woman-headshot.png",
  },
  {
    name: "Michael Rodriguez",
    role: "Marketing Manager",
    company: "Hired at Spotify",
    content:
      "I was skeptical about AI-generated resumes, but the quality blew me away. Got 3x more interview callbacks after using ResumeAI.",
    avatar: "/professional-man-headshot.png",
  },
  {
    name: "Emily Thompson",
    role: "Product Designer",
    company: "Hired at Airbnb",
    content:
      "The ATS optimization feature is a game-changer. Finally, my applications actually get seen by real recruiters instead of getting filtered out.",
    avatar: "/professional-woman-designer-headshot.png",
  },
]

export function Testimonials() {
  return (
    <section className="bg-muted/30 px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <Badge variant="outline" className="mb-4">
            Testimonials
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Loved by Job Seekers Worldwide
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            Join thousands of professionals who landed their dream jobs with ResumeAI.
          </p>
        </div>

        <div className="mt-16 grid gap-8 md:grid-cols-3">
          {testimonials.map((testimonial) => (
            <Card key={testimonial.name} className="border-border/50 bg-card">
              <CardContent className="p-6">
                <div className="mb-4 flex gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-primary text-primary" />
                  ))}
                </div>
                <p className="mb-6 text-foreground">&ldquo;{testimonial.content}&rdquo;</p>
                <div className="flex items-center gap-3">
                  <img
                    src={testimonial.avatar || "/placeholder.svg"}
                    alt={testimonial.name}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-semibold text-foreground">{testimonial.name}</p>
                    <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                    <p className="text-xs text-primary">{testimonial.company}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
