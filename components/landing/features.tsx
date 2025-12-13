import { Card, CardContent } from "@/components/ui/card"
import { Sparkles, FileText, Download, Shield, Zap, Palette } from "lucide-react"

const features = [
  {
    icon: Sparkles,
    title: "AI-Generated Content",
    description:
      "Our AI analyzes your experience and generates compelling, role-specific content that highlights your strengths.",
  },
  {
    icon: Shield,
    title: "ATS-Optimized",
    description:
      "Every resume is optimized for Applicant Tracking Systems, ensuring your application gets past automated filters.",
  },
  {
    icon: Palette,
    title: "Professional Templates",
    description: "Choose from beautifully designed templates that are clean, modern, and recruiter-approved.",
  },
  {
    icon: FileText,
    title: "Fully Editable",
    description: "Fine-tune every section of your resume with our intuitive editor. Make it uniquely yours.",
  },
  {
    icon: Download,
    title: "Multiple Export Formats",
    description: "Download your resume as PDF, Word document, or image. Perfect for any application requirement.",
  },
  {
    icon: Zap,
    title: "Ready in Minutes",
    description: "No more hours spent formatting. Get a polished, professional resume in under 5 minutes.",
  },
]

export function Features() {
  return (
    <section id="features" className="px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Everything You Need to Land Your Dream Job
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            Powerful features designed to make your job search easier and more successful.
          </p>
        </div>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <Card
              key={feature.title}
              className="border-border/50 bg-card/50 transition-all hover:border-primary/30 hover:shadow-lg"
            >
              <CardContent className="p-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="mb-2 text-lg font-semibold text-foreground">{feature.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
