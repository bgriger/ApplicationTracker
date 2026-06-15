// Mirrors the backend ApplicationResponse DTO.
export interface Application {
  id: number;
  company: string;
  role: string;
  status: ApplicationStatus;
  dateApplied: string | null;   // ISO date string ("2026-06-14") or null
  jobUrl: string | null;
  salaryRange: string | null;
  location: string | null;
  notes: string | null;
  interviewRound: number;
  interviewDate: string | null; 
  createdAt: string;            // ISO datetime string
  updatedAt: string;
}

// Mirrors the backend ApplicationStatus enum (string values).
export type ApplicationStatus =
  | 'Applied'
  | 'PhoneScreen'
  | 'Interview'
  | 'Offer'
  | 'Rejected'
  | 'Accepted';

// Shape sent when creating/updating — mirrors Create/UpdateApplicationRequest.
// Note: no id, no userId — same as the backend DTO. Server controls those.
export interface ApplicationRequest {
  company: string;
  role: string;
  status: ApplicationStatus;
  dateApplied: string | null;
  jobUrl: string | null;
  salaryRange: string | null;
  location: string | null;
  notes: string | null;
  interviewRound: number;
  interviewDate: string | null; 
}