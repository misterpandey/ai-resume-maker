"use server"

import { stripe } from "@/lib/stripe"
import { createClient } from "@/lib/supabase/server"
import { PRICING_PLANS } from "@/lib/types"

export async function createCheckoutSession(planId: string, userId: string) {
  const plan = PRICING_PLANS.find((p) => p.id === planId)
  if (!plan) {
    throw new Error("Invalid plan")
  }

  const supabase = await createClient()
  const { data: profile } = await supabase.from("profiles").select("email").eq("id", userId).single()

  const session = await stripe.checkout.sessions.create({
    ui_mode: "embedded",
    redirect_on_completion: "never",
    customer_email: profile?.email,
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: `${plan.name} - ${plan.credits} Resume Credit${plan.credits > 1 ? "s" : ""}`,
            description: plan.description,
          },
          unit_amount: plan.priceInCents,
        },
        quantity: 1,
      },
    ],
    mode: "payment",
    metadata: {
      userId,
      planId,
      credits: plan.credits.toString(),
    },
  })

  // Create pending payment record
  await supabase.from("payments").insert({
    user_id: userId,
    stripe_session_id: session.id,
    plan_id: planId,
    credits_added: plan.credits,
    amount_cents: plan.priceInCents,
    status: "pending",
  })

  return session.client_secret
}

export async function handlePaymentSuccess(sessionId: string) {
  const supabase = await createClient()

  // Get the session from Stripe
  const session = await stripe.checkout.sessions.retrieve(sessionId)

  if (session.payment_status !== "paid") {
    return { success: false, error: "Payment not completed" }
  }

  const userId = session.metadata?.userId
  const credits = Number.parseInt(session.metadata?.credits || "0", 10)

  if (!userId || !credits) {
    return { success: false, error: "Invalid session data" }
  }

  // Check if already processed
  const { data: existingPayment } = await supabase
    .from("payments")
    .select("status")
    .eq("stripe_session_id", sessionId)
    .single()

  if (existingPayment?.status === "success") {
    return { success: true, message: "Already processed" }
  }

  // Update payment status
  await supabase.from("payments").update({ status: "success" }).eq("stripe_session_id", sessionId)

  // Add credits to user
  await supabase.rpc("add_resume_credits", {
    p_user_id: userId,
    p_credits: credits,
  })

  return { success: true }
}
