import type { TrackSlug } from "@/data/tracks"

/**
 * Mock certificate registry. Replace with a database / API lookup
 * once certificates are issued from a real backend.
 */

export type Certificate = {
  id: string
  studentName: string
  track: TrackSlug
  project: string
  issueDate: string // ISO date
  status: "verified" | "revoked"
  sample?: boolean
}

// Includes the sample certificate shown on the home page so visitors can test /verify.
export const certificates: Certificate[] = [
  {
    id: "DEVVY-2026-0001",
    studentName: "Sample Student (Demo)",
    track: "full-stack",
    project: "Job application tracker",
    issueDate: "2026-11-15",
    status: "verified",
    sample: true,
  },
]
