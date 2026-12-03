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
}

// Empty until real certificates are issued. Every ID shows "not found" until then.
export const certificates: Certificate[] = []
