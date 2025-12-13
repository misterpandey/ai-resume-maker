"use client"

import type React from "react"

import { useState } from "react"
import type { Profile } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { ArrowLeft, ArrowRight, Sparkles, Loader2, AlertCircle, Plus, X } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { generateResume } from "@/app/actions/generate-resume"

interface ResumeCreatorProps {
  profile: Profile | null
  userId: string
}

type Step = "personal" | "experience" | "education" | "skills" | "generate"

interface ExperienceItem {
  title: string
  company: string
  location: string
  startDate: string
  endDate: string
  description: string
}

interface EducationItem {
  degree: string
  institution: string
  location: string
  graduationDate: string
  gpa: string
}

export function ResumeCreator({ profile, userId }: ResumeCreatorProps) {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState<Step>("personal")
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Form state
  const [personal, setPersonal] = useState({
    name: profile?.full_name || "",
    email: "",
    phone: profile?.phone || "",
    location: "",
    linkedin: "",
    github: "",
  })

  const [targetRole, setTargetRole] = useState("")
  const [experienceLevel, setExperienceLevel] = useState<string>("junior")
  const [resumeLength, setResumeLength] = useState<string>("detailed")

  const [experiences, setExperiences] = useState<ExperienceItem[]>([
    { title: "", company: "", location: "", startDate: "", endDate: "", description: "" },
  ])

  const [education, setEducation] = useState<EducationItem[]>([
    { degree: "", institution: "", location: "", graduationDate: "", gpa: "" },
  ])

  const [skills, setSkills] = useState<string[]>([])
  const [skillInput, setSkillInput] = useState("")
  const [additionalNotes, setAdditionalNotes] = useState("")

  const credits = profile?.resume_credits ?? 0

  const steps: { id: Step; label: string }[] = [
    { id: "personal", label: "Personal Info" },
    { id: "experience", label: "Experience" },
    { id: "education", label: "Education" },
    { id: "skills", label: "Skills" },
    { id: "generate", label: "Generate" },
  ]

  const currentStepIndex = steps.findIndex((s) => s.id === currentStep)
  const progress = ((currentStepIndex + 1) / steps.length) * 100

  const addExperience = () => {
    setExperiences([
      ...experiences,
      { title: "", company: "", location: "", startDate: "", endDate: "", description: "" },
    ])
  }

  const removeExperience = (index: number) => {
    setExperiences(experiences.filter((_, i) => i !== index))
  }

  const updateExperience = (index: number, field: keyof ExperienceItem, value: string) => {
    const updated = [...experiences]
    updated[index][field] = value
    setExperiences(updated)
  }

  const addEducation = () => {
    setEducation([...education, { degree: "", institution: "", location: "", graduationDate: "", gpa: "" }])
  }

  const removeEducation = (index: number) => {
    setEducation(education.filter((_, i) => i !== index))
  }

  const updateEducation = (index: number, field: keyof EducationItem, value: string) => {
    const updated = [...education]
    updated[index][field] = value
    setEducation(updated)
  }

  const addSkill = () => {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()])
      setSkillInput("")
    }
  }

  const removeSkill = (skill: string) => {
    setSkills(skills.filter((s) => s !== skill))
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault()
      addSkill()
    }
  }

  const goNext = () => {
    const stepIndex = steps.findIndex((s) => s.id === currentStep)
    if (stepIndex < steps.length - 1) {
      setCurrentStep(steps[stepIndex + 1].id)
    }
  }

  const goBack = () => {
    const stepIndex = steps.findIndex((s) => s.id === currentStep)
    if (stepIndex > 0) {
      setCurrentStep(steps[stepIndex - 1].id)
    }
  }

  const handleGenerate = async () => {
    if (credits <= 0) {
      setError("You don't have any credits left. Please purchase more to generate resumes.")
      return
    }

    if (!personal.name.trim() || !targetRole.trim()) {
      setError("Please provide your name and target role.")
      return
    }

    setIsGenerating(true)
    setError(null)

    try {
      const result = await generateResume({
        userId,
        personal,
        targetRole,
        experienceLevel,
        resumeLength,
        experiences: experiences.filter((e) => e.title || e.company),
        education: education.filter((e) => e.degree || e.institution),
        skills,
        additionalNotes,
      })

      if (result.success && result.resumeId) {
        router.push(`/dashboard/resume/${result.resumeId}`)
      } else {
        setError(result.error || "Failed to generate resume. Please try again.")
      }
    } catch {
      setError("An unexpected error occurred. Please try again.")
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Create New Resume</h1>
          <p className="text-muted-foreground">Fill in your details and let AI generate your resume.</p>
        </div>
        <Button variant="ghost" asChild>
          <Link href="/dashboard">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              {steps.map((step, index) => (
                <Badge
                  key={step.id}
                  variant={currentStep === step.id ? "default" : index < currentStepIndex ? "secondary" : "outline"}
                  className="cursor-pointer"
                  onClick={() => setCurrentStep(step.id)}
                >
                  {step.label}
                </Badge>
              ))}
            </div>
            <Badge variant="secondary" className="gap-1">
              <Sparkles className="h-3 w-3" />
              {credits} credits
            </Badge>
          </div>
          <Progress value={progress} className="mt-4 h-2" />
        </CardHeader>

        <CardContent className="space-y-6">
          {currentStep === "personal" && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    value={personal.name}
                    onChange={(e) => setPersonal({ ...personal, name: e.target.value })}
                    placeholder="John Doe"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={personal.email}
                    onChange={(e) => setPersonal({ ...personal, email: e.target.value })}
                    placeholder="john@example.com"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={personal.phone}
                    onChange={(e) => setPersonal({ ...personal, phone: e.target.value })}
                    placeholder="+1 (555) 000-0000"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    value={personal.location}
                    onChange={(e) => setPersonal({ ...personal, location: e.target.value })}
                    placeholder="San Francisco, CA"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="linkedin">LinkedIn URL</Label>
                  <Input
                    id="linkedin"
                    value={personal.linkedin}
                    onChange={(e) => setPersonal({ ...personal, linkedin: e.target.value })}
                    placeholder="linkedin.com/in/johndoe"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="github">GitHub URL</Label>
                  <Input
                    id="github"
                    value={personal.github}
                    onChange={(e) => setPersonal({ ...personal, github: e.target.value })}
                    placeholder="github.com/johndoe"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="targetRole">Target Role *</Label>
                <Input
                  id="targetRole"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="e.g., Frontend Developer, Data Analyst, Product Manager"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="experienceLevel">Experience Level</Label>
                  <Select value={experienceLevel} onValueChange={setExperienceLevel}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="fresher">Fresher / Entry Level</SelectItem>
                      <SelectItem value="junior">Junior (1-2 years)</SelectItem>
                      <SelectItem value="mid">Mid-Level (3-5 years)</SelectItem>
                      <SelectItem value="senior">Senior (5+ years)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="resumeLength">Resume Length</Label>
                  <Select value={resumeLength} onValueChange={setResumeLength}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="short">Short (1 page)</SelectItem>
                      <SelectItem value="detailed">Detailed (1-2 pages)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          {currentStep === "experience" && (
            <div className="space-y-6">
              {experiences.map((exp, index) => (
                <Card key={index} className="relative">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">Experience {index + 1}</CardTitle>
                      {experiences.length > 1 && (
                        <Button variant="ghost" size="icon" onClick={() => removeExperience(index)}>
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Job Title</Label>
                        <Input
                          value={exp.title}
                          onChange={(e) => updateExperience(index, "title", e.target.value)}
                          placeholder="Software Engineer"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Company</Label>
                        <Input
                          value={exp.company}
                          onChange={(e) => updateExperience(index, "company", e.target.value)}
                          placeholder="Acme Inc."
                        />
                      </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-3">
                      <div className="space-y-2">
                        <Label>Location</Label>
                        <Input
                          value={exp.location}
                          onChange={(e) => updateExperience(index, "location", e.target.value)}
                          placeholder="New York, NY"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Start Date</Label>
                        <Input
                          value={exp.startDate}
                          onChange={(e) => updateExperience(index, "startDate", e.target.value)}
                          placeholder="Jan 2020"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>End Date</Label>
                        <Input
                          value={exp.endDate}
                          onChange={(e) => updateExperience(index, "endDate", e.target.value)}
                          placeholder="Present"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Description (brief points or achievements)</Label>
                      <Textarea
                        value={exp.description}
                        onChange={(e) => updateExperience(index, "description", e.target.value)}
                        placeholder="- Led team of 5 engineers&#10;- Increased performance by 40%"
                        rows={3}
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}
              <Button variant="outline" onClick={addExperience} className="w-full gap-2 bg-transparent">
                <Plus className="h-4 w-4" />
                Add Another Experience
              </Button>
            </div>
          )}

          {currentStep === "education" && (
            <div className="space-y-6">
              {education.map((edu, index) => (
                <Card key={index} className="relative">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">Education {index + 1}</CardTitle>
                      {education.length > 1 && (
                        <Button variant="ghost" size="icon" onClick={() => removeEducation(index)}>
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Degree</Label>
                        <Input
                          value={edu.degree}
                          onChange={(e) => updateEducation(index, "degree", e.target.value)}
                          placeholder="Bachelor of Science in Computer Science"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Institution</Label>
                        <Input
                          value={edu.institution}
                          onChange={(e) => updateEducation(index, "institution", e.target.value)}
                          placeholder="Stanford University"
                        />
                      </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-3">
                      <div className="space-y-2">
                        <Label>Location</Label>
                        <Input
                          value={edu.location}
                          onChange={(e) => updateEducation(index, "location", e.target.value)}
                          placeholder="Stanford, CA"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Graduation Date</Label>
                        <Input
                          value={edu.graduationDate}
                          onChange={(e) => updateEducation(index, "graduationDate", e.target.value)}
                          placeholder="May 2020"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>GPA (optional)</Label>
                        <Input
                          value={edu.gpa}
                          onChange={(e) => updateEducation(index, "gpa", e.target.value)}
                          placeholder="3.8/4.0"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              <Button variant="outline" onClick={addEducation} className="w-full gap-2 bg-transparent">
                <Plus className="h-4 w-4" />
                Add Another Education
              </Button>
            </div>
          )}

          {currentStep === "skills" && (
            <div className="space-y-6">
              <div className="space-y-2">
                <Label>Skills</Label>
                <div className="flex gap-2">
                  <Input
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="e.g., JavaScript, Project Management, Data Analysis"
                  />
                  <Button type="button" onClick={addSkill} variant="secondary">
                    Add
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">Press Enter or click Add to add each skill.</p>
              </div>

              {skills.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <Badge key={skill} variant="secondary" className="gap-1 px-3 py-1">
                      {skill}
                      <button onClick={() => removeSkill(skill)} className="ml-1 hover:text-destructive">
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="additionalNotes">Additional Notes</Label>
                <Textarea
                  id="additionalNotes"
                  value={additionalNotes}
                  onChange={(e) => setAdditionalNotes(e.target.value)}
                  placeholder="Any specific projects, certifications, or achievements you want highlighted..."
                  rows={4}
                />
              </div>
            </div>
          )}

          {currentStep === "generate" && (
            <div className="space-y-6">
              <Card className="border-primary/20 bg-primary/5">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                      <Sparkles className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">Ready to Generate</h3>
                      <p className="text-sm text-muted-foreground">
                        Our AI will analyze your information and create a professional, ATS-optimized resume tailored
                        for <strong>{targetRole || "your target role"}</strong>.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="rounded-lg border border-border p-4">
                <h4 className="mb-3 font-medium text-foreground">Summary</h4>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Name:</dt>
                    <dd className="font-medium">{personal.name || "Not provided"}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Target Role:</dt>
                    <dd className="font-medium">{targetRole || "Not provided"}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Experience Level:</dt>
                    <dd className="font-medium capitalize">{experienceLevel}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Work Experiences:</dt>
                    <dd className="font-medium">{experiences.filter((e) => e.title || e.company).length}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Education Entries:</dt>
                    <dd className="font-medium">{education.filter((e) => e.degree || e.institution).length}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Skills:</dt>
                    <dd className="font-medium">{skills.length}</dd>
                  </div>
                </dl>
              </div>

              {credits <= 0 && (
                <Card className="border-destructive/30 bg-destructive/5">
                  <CardContent className="flex items-center gap-3 py-4">
                    <AlertCircle className="h-5 w-5 text-destructive" />
                    <div>
                      <p className="font-medium text-destructive">No credits remaining</p>
                      <p className="text-sm text-muted-foreground">
                        <Link href="/dashboard/billing" className="underline">
                          Purchase more credits
                        </Link>{" "}
                        to generate resumes.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {error && (
                <Card className="border-destructive/30 bg-destructive/5">
                  <CardContent className="flex items-center gap-3 py-4">
                    <AlertCircle className="h-5 w-5 text-destructive" />
                    <p className="text-sm text-destructive">{error}</p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          <div className="flex justify-between pt-4">
            <Button variant="outline" onClick={goBack} disabled={currentStepIndex === 0} className="bg-transparent">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>

            {currentStep === "generate" ? (
              <Button onClick={handleGenerate} disabled={isGenerating || credits <= 0} className="gap-2">
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Generate Resume
                  </>
                )}
              </Button>
            ) : (
              <Button onClick={goNext}>
                Next
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
