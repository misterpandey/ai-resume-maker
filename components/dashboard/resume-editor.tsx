"use client"

import type React from "react"

import { useState, useRef } from "react"
import type { Resume, ResumeContent } from "@/lib/types"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, Save, Download, FileText, Eye, Edit, Loader2, Plus, X } from "lucide-react"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { ResumePreview } from "./resume-preview"

interface ResumeEditorProps {
  resume: Resume
}

export function ResumeEditor({ resume: initialResume }: ResumeEditorProps) {
  const router = useRouter()
  const [resume, setResume] = useState(initialResume)
  const [content, setContent] = useState<ResumeContent>(initialResume.content as ResumeContent)
  const [isSaving, setIsSaving] = useState(false)
  const [activeTab, setActiveTab] = useState("edit")
  const [saveMessage, setSaveMessage] = useState<string | null>(null)
  const previewRef = useRef<HTMLDivElement>(null)

  const handleSave = async () => {
    setIsSaving(true)
    setSaveMessage(null)

    const supabase = createClient()
    const { error } = await supabase
      .from("resumes")
      .update({
        content,
        updated_at: new Date().toISOString(),
      })
      .eq("id", resume.id)

    if (error) {
      setSaveMessage("Failed to save. Please try again.")
    } else {
      setSaveMessage("Saved successfully!")
      setResume({ ...resume, content, updated_at: new Date().toISOString() })
    }

    setIsSaving(false)
    setTimeout(() => setSaveMessage(null), 3000)
  }

  const updatePersonal = (field: keyof ResumeContent["personal"], value: string) => {
    setContent({
      ...content,
      personal: { ...content.personal, [field]: value },
    })
  }

  const updateSummary = (value: string) => {
    setContent({ ...content, summary: value })
  }

  const updateExperience = (index: number, field: string, value: string | string[]) => {
    const updated = [...content.experience]
    if (field === "description") {
      updated[index] = { ...updated[index], description: value as string[] }
    } else {
      updated[index] = { ...updated[index], [field]: value as string }
    }
    setContent({ ...content, experience: updated })
  }

  const addExperience = () => {
    setContent({
      ...content,
      experience: [
        ...content.experience,
        { title: "", company: "", location: "", startDate: "", endDate: "", description: [] },
      ],
    })
  }

  const removeExperience = (index: number) => {
    setContent({
      ...content,
      experience: content.experience.filter((_, i) => i !== index),
    })
  }

  const updateEducation = (index: number, field: string, value: string) => {
    const updated = [...content.education]
    updated[index] = { ...updated[index], [field]: value }
    setContent({ ...content, education: updated })
  }

  const addEducation = () => {
    setContent({
      ...content,
      education: [...content.education, { degree: "", institution: "", location: "", graduationDate: "" }],
    })
  }

  const removeEducation = (index: number) => {
    setContent({
      ...content,
      education: content.education.filter((_, i) => i !== index),
    })
  }

  const updateSkills = (skills: string[]) => {
    setContent({ ...content, skills })
  }

  const handleExportPDF = async () => {
    // Dynamically import html2pdf
    const html2pdf = (await import("html2pdf.js")).default

    if (previewRef.current) {
      const element = previewRef.current
      const opt = {
        margin: 0,
        filename: `${resume.title.replace(/\s+/g, "_")}.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: "in", format: "letter", orientation: "portrait" as const },
      }

      html2pdf().set(opt).from(element).save()

      // Update resume status
      const supabase = createClient()
      await supabase.from("resumes").update({ status: "exported" }).eq("id", resume.id)
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/dashboard/resumes">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <h1 className="text-xl font-bold text-foreground sm:text-2xl">{resume.title}</h1>
            <p className="text-sm text-muted-foreground">Last saved {new Date(resume.updated_at).toLocaleString()}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {saveMessage && (
            <span className={`text-sm ${saveMessage.includes("Failed") ? "text-destructive" : "text-primary"}`}>
              {saveMessage}
            </span>
          )}
          <Button variant="outline" onClick={handleSave} disabled={isSaving} className="gap-2 bg-transparent">
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save
          </Button>
          <Button onClick={handleExportPDF} className="gap-2">
            <Download className="h-4 w-4" />
            Export PDF
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="edit" className="gap-2">
            <Edit className="h-4 w-4" />
            Edit
          </TabsTrigger>
          <TabsTrigger value="preview" className="gap-2">
            <Eye className="h-4 w-4" />
            Preview
          </TabsTrigger>
        </TabsList>

        <TabsContent value="edit" className="mt-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-6">
              {/* Personal Information */}
              <Card>
                <CardContent className="pt-6">
                  <h3 className="mb-4 flex items-center gap-2 font-semibold text-foreground">
                    <FileText className="h-4 w-4" />
                    Personal Information
                  </h3>
                  <div className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        placeholder="Full Name"
                        value={content.personal.name}
                        onChange={(e) => updatePersonal("name", e.target.value)}
                      />
                      <Input
                        placeholder="Email"
                        type="email"
                        value={content.personal.email}
                        onChange={(e) => updatePersonal("email", e.target.value)}
                      />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        placeholder="Phone"
                        value={content.personal.phone}
                        onChange={(e) => updatePersonal("phone", e.target.value)}
                      />
                      <Input
                        placeholder="Location"
                        value={content.personal.location}
                        onChange={(e) => updatePersonal("location", e.target.value)}
                      />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        placeholder="LinkedIn URL"
                        value={content.personal.linkedin || ""}
                        onChange={(e) => updatePersonal("linkedin", e.target.value)}
                      />
                      <Input
                        placeholder="GitHub URL"
                        value={content.personal.github || ""}
                        onChange={(e) => updatePersonal("github", e.target.value)}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Summary */}
              <Card>
                <CardContent className="pt-6">
                  <h3 className="mb-4 font-semibold text-foreground">Professional Summary</h3>
                  <Textarea
                    placeholder="Write a compelling professional summary..."
                    value={content.summary}
                    onChange={(e) => updateSummary(e.target.value)}
                    rows={4}
                  />
                </CardContent>
              </Card>

              {/* Skills */}
              <Card>
                <CardContent className="pt-6">
                  <h3 className="mb-4 font-semibold text-foreground">Skills</h3>
                  <SkillsEditor skills={content.skills} onChange={updateSkills} />
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              {/* Experience */}
              <Card>
                <CardContent className="pt-6">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="font-semibold text-foreground">Experience</h3>
                    <Button variant="outline" size="sm" onClick={addExperience} className="gap-1 bg-transparent">
                      <Plus className="h-3 w-3" />
                      Add
                    </Button>
                  </div>
                  <div className="space-y-6">
                    {content.experience.map((exp, index) => (
                      <div key={index} className="relative rounded-lg border border-border p-4">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="absolute right-2 top-2 h-6 w-6"
                          onClick={() => removeExperience(index)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                        <div className="space-y-3">
                          <div className="grid gap-3 sm:grid-cols-2">
                            <Input
                              placeholder="Job Title"
                              value={exp.title}
                              onChange={(e) => updateExperience(index, "title", e.target.value)}
                            />
                            <Input
                              placeholder="Company"
                              value={exp.company}
                              onChange={(e) => updateExperience(index, "company", e.target.value)}
                            />
                          </div>
                          <div className="grid gap-3 sm:grid-cols-3">
                            <Input
                              placeholder="Location"
                              value={exp.location}
                              onChange={(e) => updateExperience(index, "location", e.target.value)}
                            />
                            <Input
                              placeholder="Start Date"
                              value={exp.startDate}
                              onChange={(e) => updateExperience(index, "startDate", e.target.value)}
                            />
                            <Input
                              placeholder="End Date"
                              value={exp.endDate}
                              onChange={(e) => updateExperience(index, "endDate", e.target.value)}
                            />
                          </div>
                          <Textarea
                            placeholder="Description (one bullet point per line)"
                            value={exp.description.join("\n")}
                            onChange={(e) =>
                              updateExperience(index, "description", e.target.value.split("\n").filter(Boolean))
                            }
                            rows={3}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Education */}
              <Card>
                <CardContent className="pt-6">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="font-semibold text-foreground">Education</h3>
                    <Button variant="outline" size="sm" onClick={addEducation} className="gap-1 bg-transparent">
                      <Plus className="h-3 w-3" />
                      Add
                    </Button>
                  </div>
                  <div className="space-y-4">
                    {content.education.map((edu, index) => (
                      <div key={index} className="relative rounded-lg border border-border p-4">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="absolute right-2 top-2 h-6 w-6"
                          onClick={() => removeEducation(index)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                        <div className="space-y-3">
                          <div className="grid gap-3 sm:grid-cols-2">
                            <Input
                              placeholder="Degree"
                              value={edu.degree}
                              onChange={(e) => updateEducation(index, "degree", e.target.value)}
                            />
                            <Input
                              placeholder="Institution"
                              value={edu.institution}
                              onChange={(e) => updateEducation(index, "institution", e.target.value)}
                            />
                          </div>
                          <div className="grid gap-3 sm:grid-cols-2">
                            <Input
                              placeholder="Location"
                              value={edu.location}
                              onChange={(e) => updateEducation(index, "location", e.target.value)}
                            />
                            <Input
                              placeholder="Graduation Date"
                              value={edu.graduationDate}
                              onChange={(e) => updateEducation(index, "graduationDate", e.target.value)}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="preview" className="mt-6">
          <div className="flex justify-center">
            <div ref={previewRef}>
              <ResumePreview content={content} />
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function SkillsEditor({ skills, onChange }: { skills: string[]; onChange: (skills: string[]) => void }) {
  const [input, setInput] = useState("")

  const addSkill = () => {
    if (input.trim() && !skills.includes(input.trim())) {
      onChange([...skills, input.trim()])
      setInput("")
    }
  }

  const removeSkill = (skill: string) => {
    onChange(skills.filter((s) => s !== skill))
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault()
      addSkill()
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Input
          placeholder="Add a skill..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <Button type="button" onClick={addSkill} variant="secondary">
          Add
        </Button>
      </div>
      {skills.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {skills.map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-sm text-secondary-foreground"
            >
              {skill}
              <button onClick={() => removeSkill(skill)} className="hover:text-destructive">
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
