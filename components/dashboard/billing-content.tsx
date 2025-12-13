"use client"

import { useState } from "react"
import type { Profile, Payment } from "@/lib/types"
import { PRICING_PLANS } from "@/lib/types"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Check, Sparkles, CreditCard } from "lucide-react"
import { CheckoutModal } from "./checkout-modal"

interface BillingContentProps {
  profile: Profile | null
  payments: Payment[]
  userId: string
}

export function BillingContent({ profile, payments, userId }: BillingContentProps) {
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null)
  const credits = profile?.resume_credits ?? 0

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Billing & Credits</h1>
        <p className="text-muted-foreground">Manage your resume credits and purchase more.</p>
      </div>

      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="flex items-center justify-between py-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <Sparkles className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Current Balance</p>
              <p className="text-3xl font-bold text-foreground">{credits} Credits</p>
            </div>
          </div>
          <Badge variant={credits > 0 ? "default" : "secondary"}>{credits > 0 ? "Active" : "No credits"}</Badge>
        </CardContent>
      </Card>

      <div>
        <h2 className="mb-4 text-xl font-semibold text-foreground">Purchase Credits</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {PRICING_PLANS.map((plan) => (
            <Card
              key={plan.id}
              className={`relative transition-all hover:shadow-lg ${
                plan.popular ? "border-primary shadow-md" : "border-border"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground">Best Value</Badge>
                </div>
              )}
              <CardHeader>
                <CardTitle className="text-lg">{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <span className="text-3xl font-bold text-foreground">${(plan.priceInCents / 100).toFixed(2)}</span>
                </div>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-primary" />
                    {plan.credits} AI Resume{plan.credits > 1 ? "s" : ""}
                  </li>
                  <li className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-primary" />
                    All Templates
                  </li>
                  <li className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-primary" />
                    PDF & Word Export
                  </li>
                </ul>
              </CardContent>
              <CardFooter>
                <Button
                  onClick={() => setSelectedPlan(plan.id)}
                  className={`w-full ${plan.popular ? "" : "bg-foreground hover:bg-foreground/90"}`}
                >
                  Buy Now
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>

      {payments.length > 0 && (
        <div>
          <h2 className="mb-4 text-xl font-semibold text-foreground">Payment History</h2>
          <Card>
            <CardContent className="p-0">
              <div className="divide-y divide-border">
                {payments.map((payment) => (
                  <div key={payment.id} className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                        <CreditCard className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">
                          {PRICING_PLANS.find((p) => p.id === payment.plan_id)?.name || "Credit Purchase"}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(payment.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-foreground">${(payment.amount_cents / 100).toFixed(2)}</p>
                      <p className="text-sm text-primary">+{payment.credits_added} credits</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {selectedPlan && <CheckoutModal planId={selectedPlan} userId={userId} onClose={() => setSelectedPlan(null)} />}
    </div>
  )
}
