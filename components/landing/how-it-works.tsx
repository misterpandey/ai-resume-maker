import { Badge } from "@/components/ui/badge"

const steps = [
  {
    step: "01",
    title: "Enter Your Details",
    description:
      "Fill in your personal information, work experience, education, and skills. Our smart form adapts to your career level.",
  },
  {
    step: "02",
    title: "AI Generates Your Resume",
    description:
      "Our AI analyzes your input and creates compelling, ATS-optimized content tailored to your target role.",
  },
  {
    step: "03",
    title: "Customize & Download",
    description:
      "Review the generated resume, make any edits you want, choose a template, and download in your preferred format.",
  },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-muted/30 px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <Badge variant="outline" className="mb-4">
            How It Works
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Create Your Perfect Resume in 3 Simple Steps
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            No design skills needed. Our AI handles the heavy lifting so you can focus on what matters.
          </p>
        </div>

        <div className="mt-16 grid gap-8 md:grid-cols-3">
          {steps.map((item, index) => (
            <div key={item.step} className="relative">
              {index < steps.length - 1 && (
                <div className="absolute left-1/2 top-12 hidden h-0.5 w-full -translate-y-1/2 bg-border md:block" />
              )}
              <div className="relative flex flex-col items-center text-center">
                <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full border-2 border-primary bg-background text-3xl font-bold text-primary">
                  {item.step}
                </div>
                <h3 className="mb-3 text-xl font-semibold text-foreground">{item.title}</h3>
                <p className="text-muted-foreground">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
