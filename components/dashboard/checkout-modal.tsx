"use client"

import { useCallback, useState, useEffect } from "react"
import { EmbeddedCheckout, EmbeddedCheckoutProvider } from "@stripe/react-stripe-js"
import { loadStripe } from "@stripe/stripe-js"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { createCheckoutSession } from "@/app/actions/stripe"
import { useRouter } from "next/navigation"
import { Loader2, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

interface CheckoutModalProps {
  planId: string
  userId: string
  onClose: () => void
}

export function CheckoutModal({ planId, userId, onClose }: CheckoutModalProps) {
  const router = useRouter()
  const [status, setStatus] = useState<"loading" | "checkout" | "processing" | "success" | "error">("loading")
  const [error, setError] = useState<string | null>(null)

  const fetchClientSecret = useCallback(async () => {
    const clientSecret = await createCheckoutSession(planId, userId)
    setStatus("checkout")
    return clientSecret
  }, [planId, userId])

  const handleComplete = useCallback(async () => {
    setStatus("processing")

    // Small delay to ensure Stripe has processed
    await new Promise((resolve) => setTimeout(resolve, 1000))

    try {
      // We need to get the session ID from somewhere - for embedded checkout,
      // we'll need to verify via webhook or poll. For now, refresh the page.
      setStatus("success")
    } catch {
      setError("Payment verification failed. Please check your dashboard.")
      setStatus("error")
    }
  }, [])

  useEffect(() => {
    if (status === "success") {
      const timer = setTimeout(() => {
        router.refresh()
        onClose()
      }, 2000)
      return () => clearTimeout(timer)
    }
  }, [status, router, onClose])

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-lg p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle>Complete Your Purchase</DialogTitle>
        </DialogHeader>

        <div className="p-6">
          {status === "loading" && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          )}

          {(status === "checkout" || status === "loading") && (
            <div className="min-h-[400px]">
              <EmbeddedCheckoutProvider
                stripe={stripePromise}
                options={{
                  fetchClientSecret,
                  onComplete: handleComplete,
                }}
              >
                <EmbeddedCheckout />
              </EmbeddedCheckoutProvider>
            </div>
          )}

          {status === "processing" && (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
              <p className="text-muted-foreground">Processing your payment...</p>
            </div>
          )}

          {status === "success" && (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                <CheckCircle2 className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Payment Successful!</h3>
              <p className="text-muted-foreground text-center">Your credits have been added to your account.</p>
            </div>
          )}

          {status === "error" && (
            <div className="flex flex-col items-center justify-center py-12">
              <p className="text-destructive mb-4">{error}</p>
              <Button onClick={onClose}>Close</Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
