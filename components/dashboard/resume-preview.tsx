import type { ResumeContent } from "@/lib/types"
import { Mail, Phone, MapPin, Linkedin, Github } from "lucide-react"

interface ResumePreviewProps {
  content: ResumeContent
}

export function ResumePreview({ content }: ResumePreviewProps) {
  return (
    <div
      className="w-[8.5in] min-h-[11in] bg-white p-8 shadow-lg text-gray-900"
      style={{ fontFamily: "Georgia, serif" }}
    >
      {/* Header */}
      <header className="mb-6 border-b-2 border-gray-800 pb-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{content.personal.name || "Your Name"}</h1>
        <div className="flex flex-wrap gap-4 text-sm text-gray-600">
          {content.personal.email && (
            <span className="flex items-center gap-1">
              <Mail className="h-3 w-3" />
              {content.personal.email}
            </span>
          )}
          {content.personal.phone && (
            <span className="flex items-center gap-1">
              <Phone className="h-3 w-3" />
              {content.personal.phone}
            </span>
          )}
          {content.personal.location && (
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {content.personal.location}
            </span>
          )}
          {content.personal.linkedin && (
            <span className="flex items-center gap-1">
              <Linkedin className="h-3 w-3" />
              {content.personal.linkedin}
            </span>
          )}
          {content.personal.github && (
            <span className="flex items-center gap-1">
              <Github className="h-3 w-3" />
              {content.personal.github}
            </span>
          )}
        </div>
      </header>

      {/* Summary */}
      {content.summary && (
        <section className="mb-6">
          <h2 className="text-lg font-bold text-gray-800 mb-2 uppercase tracking-wide">Professional Summary</h2>
          <p className="text-sm leading-relaxed text-gray-700">{content.summary}</p>
        </section>
      )}

      {/* Experience */}
      {content.experience.length > 0 && content.experience.some((e) => e.title || e.company) && (
        <section className="mb-6">
          <h2 className="text-lg font-bold text-gray-800 mb-3 uppercase tracking-wide">Experience</h2>
          <div className="space-y-4">
            {content.experience
              .filter((e) => e.title || e.company)
              .map((exp, index) => (
                <div key={index}>
                  <div className="flex justify-between items-start mb-1">
                    <div>
                      <h3 className="font-bold text-gray-900">{exp.title}</h3>
                      <p className="text-gray-700">
                        {exp.company}
                        {exp.location && `, ${exp.location}`}
                      </p>
                    </div>
                    <span className="text-sm text-gray-600 whitespace-nowrap">
                      {exp.startDate}
                      {exp.endDate && ` - ${exp.endDate}`}
                    </span>
                  </div>
                  {exp.description.length > 0 && (
                    <ul className="list-disc list-outside ml-5 text-sm text-gray-700 space-y-1 mt-2">
                      {exp.description.map((bullet, i) => (
                        <li key={i}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
          </div>
        </section>
      )}

      {/* Education */}
      {content.education.length > 0 && content.education.some((e) => e.degree || e.institution) && (
        <section className="mb-6">
          <h2 className="text-lg font-bold text-gray-800 mb-3 uppercase tracking-wide">Education</h2>
          <div className="space-y-3">
            {content.education
              .filter((e) => e.degree || e.institution)
              .map((edu, index) => (
                <div key={index} className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-gray-900">{edu.degree}</h3>
                    <p className="text-gray-700">
                      {edu.institution}
                      {edu.location && `, ${edu.location}`}
                    </p>
                    {edu.gpa && <p className="text-sm text-gray-600">GPA: {edu.gpa}</p>}
                  </div>
                  <span className="text-sm text-gray-600">{edu.graduationDate}</span>
                </div>
              ))}
          </div>
        </section>
      )}

      {/* Skills */}
      {content.skills.length > 0 && (
        <section>
          <h2 className="text-lg font-bold text-gray-800 mb-2 uppercase tracking-wide">Skills</h2>
          <p className="text-sm text-gray-700">{content.skills.join(" • ")}</p>
        </section>
      )}
    </div>
  )
}
