import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { BillingContent } from "@/components/dashboard/billing-content"

export default async function BillingPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  const { data: payments } = await supabase
    .from("payments")
    .select("*")
    .eq("user_id", user.id)
    .eq("status", "success")
    .order("created_at", { ascending: false })
    .limit(10)

  return <BillingContent profile={profile} payments={payments || []} userId={user.id} />
}
