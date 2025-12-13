import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

export function CTA() {
  return (
    <section className="px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-4xl">
        <div className="relative overflow-hidden rounded-3xl bg-foreground px-8 py-16 text-center sm:px-16 sm:py-20">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/20 via-transparent to-transparent" />
          <div className="relative">
            <h2 className="text-balance text-3xl font-bold tracking-tight text-background sm:text-4xl">
              Ready to Land Your Dream Job?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-background/80">
              Join thousands of successful job seekers. Create your first AI-powered resume for free today.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button size="lg" variant="secondary" asChild className="gap-2 px-8 text-base">
                <Link href="/auth/sign-up">
                  Start Building for Free
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
            <p className="mt-6 text-sm text-background/60">No credit card required. 3 free resumes included.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
