import { stripe } from "@/lib/stripe"
import { createClient } from "@supabase/supabase-js"
import { headers } from "next/headers"
import { NextResponse } from "next/server"

// Use service role for webhook to bypass RLS
const supabaseAdmin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

export async function POST(req: Request) {
  const body = await req.text()
  const headersList = await headers()
  const signature = headersList.get("stripe-signature")

  if (!signature) {
    return NextResponse.json({ error: "No signature" }, { status: 400 })
  }

  let event

  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET || "")
  } catch (err) {
    console.error("Webhook signature verification failed:", err)
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object

    if (session.payment_status === "paid") {
      const userId = session.metadata?.userId
      const credits = Number.parseInt(session.metadata?.credits || "0", 10)

      if (userId && credits) {
        // Check if already processed
        const { data: existingPayment } = await supabaseAdmin
          .from("payments")
          .select("status")
          .eq("stripe_session_id", session.id)
          .single()

        if (existingPayment?.status !== "success") {
          // Update payment status
          await supabaseAdmin
            .from("payments")
            .update({
              status: "success",
              stripe_payment_intent_id: session.payment_intent as string,
            })
            .eq("stripe_session_id", session.id)

          // Add credits to user
          await supabaseAdmin.rpc("add_resume_credits", {
            p_user_id: userId,
            p_credits: credits,
          })
        }
      }
    }
  }

  return NextResponse.json({ received: true })
}
