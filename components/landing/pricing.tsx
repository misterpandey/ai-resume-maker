import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Check } from "lucide-react"
import Link from "next/link"
import { PRICING_PLANS } from "@/lib/types"

export function Pricing() {
  return (
    <section id="pricing" className="px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <Badge variant="outline" className="mb-4">
            Pricing
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Simple, Transparent Pricing</h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            Start free with 3 AI-generated resumes. Need more? Choose a plan that fits your job search.
          </p>
        </div>

        <div className="mt-16 grid gap-8 md:grid-cols-3">
          <Card className="relative border-border/50">
            <CardHeader>
              <CardTitle className="text-xl">Free Trial</CardTitle>
              <CardDescription>Perfect to get started</CardDescription>
              <div className="mt-4">
                <span className="text-4xl font-bold text-foreground">Rs. 0</span>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {["3 AI-generated resumes", "All templates included", "PDF & Word export", "Basic editing tools"].map(
                  (feature) => (
                    <li key={feature} className="flex items-center gap-3 text-sm">
                      <Check className="h-4 w-4 text-primary" />
                      <span>{feature}</span>
                    </li>
                  ),
                )}
              </ul>
            </CardContent>
            <CardFooter>
              <Button variant="outline" className="w-full bg-transparent" asChild>
                <Link href="/auth/sign-up">Get Started</Link>
              </Button>
            </CardFooter>
          </Card>

          {PRICING_PLANS.map((plan) => (
            <Card
              key={plan.id}
              className={`relative ${plan.popular ? "border-primary shadow-lg shadow-primary/10" : "border-border/50"}`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground">Most Popular</Badge>
                </div>
              )}
              <CardHeader>
                <CardTitle className="text-xl">{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
                <div className="mt-4">
                  <span className="text-4xl font-bold text-foreground">Rs. {(plan.priceInCents / 10).toFixed(2)}</span>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {[
                    `${plan.credits} AI-generated resume${plan.credits > 1 ? "s" : ""}`,
                    "All templates included",
                    "PDF & Word export",
                    "Advanced editing tools",
                    "Priority support",
                  ].map((feature) => (
                    <li key={feature} className="flex items-center gap-3 text-sm">
                      <Check className="h-4 w-4 text-primary" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button className={`w-full ${plan.popular ? "" : "bg-foreground hover:bg-foreground/90"}`} asChild>
                  <Link href="/auth/sign-up">Buy Now</Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
