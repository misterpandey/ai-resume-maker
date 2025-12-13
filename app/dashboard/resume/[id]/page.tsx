import { createClient } from "@/lib/supabase/server"
import { redirect, notFound } from "next/navigation"
import { ResumeEditor } from "@/components/dashboard/resume-editor"

export default async function ResumeEditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: resume, error } = await supabase
    .from("resumes")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single()

  if (error || !resume) {
    notFound()
  }

  return <ResumeEditor resume={resume} />
}
