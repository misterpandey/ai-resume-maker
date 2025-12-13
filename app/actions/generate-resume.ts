"use server"

import { createClient } from "@/lib/supabase/server"
import { generateText } from "ai"
import type { ResumeContent } from "@/lib/types"

interface GenerateResumeInput {
  userId: string
  personal: {
    name: string
    email: string
    phone: string
    location: string
    linkedin?: string
    github?: string
  }
  targetRole: string
  experienceLevel: string
  resumeLength: string
  experiences: Array<{
    title: string
    company: string
    location: string
    startDate: string
    endDate: string
    description: string
  }>
  education: Array<{
    degree: string
    institution: string
    location: string
    graduationDate: string
    gpa: string
  }>
  skills: string[]
  additionalNotes: string
}

export async function generateResume(
  input: GenerateResumeInput,
): Promise<{ success: boolean; resumeId?: string; error?: string }> {
  const supabase = await createClient()

  // Check user credits
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("resume_credits")
    .eq("id", input.userId)
    .single()

  if (profileError || !profile) {
    return { success: false, error: "Failed to verify user credits" }
  }

  if (profile.resume_credits <= 0) {
    return { success: false, error: "No credits remaining. Please purchase more credits." }
  }

  // Build the prompt
  const prompt = buildResumePrompt(input)

  try {
    // Generate resume content using AI
    const { text } = await generateText({
      model: "openai/gpt-4o-mini",
      prompt,
      maxTokens: 2000,
    })

    // Parse the AI response
    let resumeData: Partial<ResumeContent>
    try {
      // Extract JSON from the response (handle markdown code blocks)
      let jsonText = text
      const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/)
      if (jsonMatch) {
        jsonText = jsonMatch[1]
      }
      resumeData = JSON.parse(jsonText.trim())
    } catch {
      // If parsing fails, create a basic structure from the text
      resumeData = {
        summary: text.slice(0, 500),
        skills: input.skills,
      }
    }

    // Combine user input with AI-generated content
    const fullContent: ResumeContent = {
      personal: input.personal,
      summary: resumeData.summary || "",
      experience: input.experiences.map((exp, index) => ({
        title: exp.title,
        company: exp.company,
        location: exp.location,
        startDate: exp.startDate,
        endDate: exp.endDate,
        description: resumeData.experience?.[index]?.description || exp.description.split("\n").filter(Boolean) || [],
      })),
      education: input.education.map((edu) => ({
        degree: edu.degree,
        institution: edu.institution,
        location: edu.location,
        graduationDate: edu.graduationDate,
        gpa: edu.gpa,
      })),
      skills: resumeData.skills || input.skills,
    }

    // Decrement credits atomically
    const { data: creditResult, error: creditError } = await supabase.rpc("decrement_resume_credits", {
      p_user_id: input.userId,
    })

    if (creditError || creditResult === -1) {
      return { success: false, error: "Failed to use credit. Please try again." }
    }

    // Create resume in database
    const { data: resume, error: resumeError } = await supabase
      .from("resumes")
      .insert({
        user_id: input.userId,
        title: `${input.targetRole} Resume`,
        template_id: "professional",
        content: fullContent,
        status: "generated",
      })
      .select("id")
      .single()

    if (resumeError || !resume) {
      // Refund the credit if resume creation failed
      await supabase.rpc("add_resume_credits", { p_user_id: input.userId, p_credits: 1 })
      return { success: false, error: "Failed to save resume. Please try again." }
    }

    return { success: true, resumeId: resume.id }
  } catch (error) {
    console.error("Resume generation error:", error)
    return { success: false, error: "AI generation failed. Please try again." }
  }
}

function buildResumePrompt(input: GenerateResumeInput): string {
  const experienceText = input.experiences
    .filter((e) => e.title || e.company)
    .map(
      (e) => `
    - Title: ${e.title}
    - Company: ${e.company}
    - Location: ${e.location}
    - Duration: ${e.startDate} to ${e.endDate}
    - Notes: ${e.description}
    `,
    )
    .join("\n")

  const educationText = input.education
    .filter((e) => e.degree || e.institution)
    .map(
      (e) => `
    - Degree: ${e.degree}
    - Institution: ${e.institution}
    - Location: ${e.location}
    - Graduation: ${e.graduationDate}
    - GPA: ${e.gpa || "N/A"}
    `,
    )
    .join("\n")

  return `You are a professional resume writer. Generate ATS-optimized resume content for the following candidate.

TARGET ROLE: ${input.targetRole}
EXPERIENCE LEVEL: ${input.experienceLevel}
RESUME LENGTH: ${input.resumeLength}

CANDIDATE INFORMATION:
Name: ${input.personal.name}
Location: ${input.personal.location}

WORK EXPERIENCE:
${experienceText || "No work experience provided"}

EDUCATION:
${educationText || "No education provided"}

SKILLS PROVIDED: ${input.skills.join(", ") || "None specified"}

ADDITIONAL NOTES: ${input.additionalNotes || "None"}

INSTRUCTIONS:
1. Write a compelling professional summary (2-3 sentences) highlighting key strengths for the ${input.targetRole} role
2. For each work experience, generate 3-4 bullet points with strong action verbs and quantified achievements where possible
3. Suggest additional relevant skills for the ${input.targetRole} role
4. Use ATS-friendly keywords throughout
5. Do NOT invent companies, degrees, or make up specific metrics if not provided

Return ONLY valid JSON in this exact format:
{
  "summary": "Professional summary here...",
  "experience": [
    {
      "description": ["Bullet point 1", "Bullet point 2", "Bullet point 3"]
    }
  ],
  "skills": ["Skill 1", "Skill 2", "Skill 3"]
}

The experience array should have one object for each work experience provided, in the same order.`
}
