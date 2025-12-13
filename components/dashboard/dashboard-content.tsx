"use client"

import type { Profile, Resume } from "@/lib/types"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus, FileText, Sparkles, ArrowRight, Clock } from "lucide-react"
import Link from "next/link"

interface DashboardContentProps {
  profile: Profile | null
  resumes: Resume[]
}

export function DashboardContent({ profile, resumes }: DashboardContentProps) {
  const credits = profile?.resume_credits ?? 0

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
          Welcome back{profile?.full_name ? `, ${profile.full_name.split(" ")[0]}` : ""}!
        </h1>
        <p className="mt-1 text-muted-foreground">Create and manage your AI-powered resumes.</p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Sparkles className="h-5 w-5 text-primary" />
              Resume Credits
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold text-primary">{credits}</span>
              <span className="text-muted-foreground">remaining</span>
            </div>
            {credits === 0 && (
              <Button asChild className="mt-4 w-full" size="sm">
                <Link href="/dashboard/billing">Buy More Credits</Link>
              </Button>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              <FileText className="h-5 w-5 text-muted-foreground" />
              Total Resumes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold text-foreground">{resumes.length}</span>
              <span className="text-muted-foreground">created</span>
            </div>
          </CardContent>
        </Card>

        <Card className="sm:col-span-2 lg:col-span-1">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full gap-2">
              <Link href="/dashboard/create">
                <Plus className="h-4 w-4" />
                Create New Resume
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-foreground">Recent Resumes</h2>
          {resumes.length > 0 && (
            <Button variant="ghost" asChild className="gap-1">
              <Link href="/dashboard/resumes">
                View All
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          )}
        </div>

        {resumes.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                <FileText className="h-8 w-8 text-muted-foreground" />
              </div>
              <CardTitle className="mb-2 text-lg">No resumes yet</CardTitle>
              <CardDescription className="mb-4 text-center">
                Create your first AI-powered resume in minutes.
              </CardDescription>
              <Button asChild className="gap-2">
                <Link href="/dashboard/create">
                  <Plus className="h-4 w-4" />
                  Create Resume
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {resumes.slice(0, 6).map((resume) => (
              <Card key={resume.id} className="group transition-all hover:border-primary/30 hover:shadow-md">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <CardTitle className="line-clamp-1 text-base">{resume.title}</CardTitle>
                    <Badge
                      variant={
                        resume.status === "generated"
                          ? "default"
                          : resume.status === "exported"
                            ? "secondary"
                            : "outline"
                      }
                      className="text-xs"
                    >
                      {resume.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" />
                    <span>Updated {new Date(resume.updated_at).toLocaleDateString()}</span>
                  </div>
                  <Button asChild variant="outline" className="w-full bg-transparent">
                    <Link href={`/dashboard/resume/${resume.id}`}>View Resume</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {credits === 0 && (
        <Card className="border-amber-500/30 bg-amber-500/5">
          <CardContent className="flex flex-col items-center gap-4 py-6 sm:flex-row sm:justify-between">
            <div>
              <h3 className="font-semibold text-foreground">Out of credits?</h3>
              <p className="text-sm text-muted-foreground">Purchase more credits to continue creating AI resumes.</p>
            </div>
            <Button asChild>
              <Link href="/dashboard/billing">View Plans</Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
