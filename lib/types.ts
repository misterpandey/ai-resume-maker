export interface Profile {
  id: string
  email: string
  full_name: string | null
  phone: string | null
  phone_verified: boolean
  resume_credits: number
  created_at: string
  updated_at: string
}

export interface ResumeContent {
  personal: {
    name: string
    email: string
    phone: string
    location: string
    linkedin?: string
    github?: string
  }
  summary: string
  experience: Array<{
    title: string
    company: string
    location: string
    startDate: string
    endDate: string
    description: string[]
  }>
  education: Array<{
    degree: string
    institution: string
    location: string
    graduationDate: string
    gpa?: string
  }>
  skills: string[]
  certifications?: Array<{
    name: string
    issuer: string
    date: string
  }>
  projects?: Array<{
    name: string
    description: string
    technologies: string[]
    link?: string
  }>
}

export interface Resume {
  id: string
  user_id: string
  title: string
  template_id: string
  content: ResumeContent
  status: "draft" | "generated" | "exported"
  created_at: string
  updated_at: string
}

export interface Payment {
  id: string
  user_id: string
  stripe_session_id: string | null
  stripe_payment_intent_id: string | null
  plan_id: string
  credits_added: number
  amount_cents: number
  currency: string
  status: "pending" | "success" | "failed"
  created_at: string
}

export interface PricingPlan {
  id: string
  name: string
  credits: number
  priceInCents: number
  description: string
  popular?: boolean
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: "plan_1",
    name: "Starter",
    credits: 1,
    priceInCents: 499,
    description: "Perfect for a single job application",
  },
  {
    id: "plan_3",
    name: "Professional",
    credits: 3,
    priceInCents: 999,
    description: "Best value for active job seekers",
    popular: true,
  },
  {
    id: "plan_10",
    name: "Career Pack",
    credits: 10,
    priceInCents: 2499,
    description: "For extensive job searching",
  },
]
