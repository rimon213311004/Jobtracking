export type JobStatus = 'saved' | 'applied' | 'interview' | 'offer' | 'rejected';

export interface Job {
  _id: string;
  company: string;
  position: string;
  status: JobStatus;
  location: string;
  jobType: string;
  salary: string;
  link: string;
  notes: string;
  appliedDate: string;
  source: 'manual' | 'bdjobs';
  applyId?: number;
  bdJobId?: number;
  deadline?: string;
  viewedByEmployer: boolean;
  isBoosted: boolean;
  matchPercentage: number;
  unreadMessageCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Stats {
  saved: number;
  applied: number;
  interview: number;
  offer: number;
  rejected: number;
  total: number;
}

export interface SyncSummary {
  fetched: number;
  totalOnBdjobs: number;
  created: number;
  updated: number;
  syncedAt: string;
}

export const STATUS_META: Record<JobStatus, { label: string; color: string; glow: string }> = {
  saved: { label: 'Saved', color: '#8b5cf6', glow: 'rgba(139,92,246,0.5)' },
  applied: { label: 'Applied', color: '#3b82f6', glow: 'rgba(59,130,246,0.5)' },
  interview: { label: 'Interview', color: '#f59e0b', glow: 'rgba(245,158,11,0.5)' },
  offer: { label: 'Offer', color: '#10b981', glow: 'rgba(16,185,129,0.5)' },
  rejected: { label: 'Rejected', color: '#ef4444', glow: 'rgba(239,68,68,0.5)' },
};
