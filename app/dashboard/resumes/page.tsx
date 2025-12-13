import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { ResumesContent } from "@/components/dashboard/resumes-content"

export default async function ResumesPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: resumes } = await supabase
    .from("resumes")
    .select("*")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false })

  return <ResumesContent resumes={resumes || []} />
}
