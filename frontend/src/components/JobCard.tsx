'use client';

import { motion } from 'framer-motion';
import { Building2, Calendar, ExternalLink, Eye, Trash2, Zap } from 'lucide-react';
import type { Job, JobStatus } from '@/lib/types';
import { STATUS_META } from '@/lib/types';

interface Props {
  job: Job;
  index: number;
  onStatusChange: (id: string, status: JobStatus) => void;
  onDelete: (id: string) => void;
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function JobCard({ job, index, onStatusChange, onDelete }: Props) {
  // Older records can carry a status that predates the current enum.
  const meta = STATUS_META[job.status] ?? STATUS_META.applied;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 28, rotateX: -12 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.18 } }}
      transition={{ delay: Math.min(index * 0.03, 0.4), type: 'spring', stiffness: 120, damping: 18 }}
      whileHover={{ y: -6, rotateY: 3, scale: 1.015 }}
      style={{ transformStyle: 'preserve-3d', perspective: 1000 }}
      className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-xl transition-shadow hover:shadow-[0_18px_50px_-12px_rgba(0,0,0,0.8)]"
    >
      <div
        className="absolute inset-x-0 top-0 h-[2px] opacity-80"
        style={{ background: `linear-gradient(90deg, transparent, ${meta.color}, transparent)` }}
      />
      <div
        className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full opacity-[0.12] blur-3xl transition-opacity duration-500 group-hover:opacity-30"
        style={{ background: meta.color }}
      />

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold text-white/95" title={job.position}>
            {job.position}
          </h3>
          <p className="mt-1 flex items-center gap-1.5 truncate text-sm text-white/55">
            <Building2 size={13} className="shrink-0" />
            {job.company}
          </p>
        </div>

        <span
          className="shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider"
          style={{
            color: meta.color,
            borderColor: `${meta.color}55`,
            background: `${meta.color}14`,
            boxShadow: `0 0 16px ${meta.glow}`,
          }}
        >
          {meta.label}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-white/45">
        <span className="flex items-center gap-1.5">
          <Calendar size={12} />
          {formatDate(job.appliedDate)}
        </span>
        {job.salary && <span className="text-emerald-300/70">{job.salary}</span>}
        {job.viewedByEmployer && (
          <span className="flex items-center gap-1.5 text-sky-300/80">
            <Eye size={12} />
            Viewed
          </span>
        )}
        {job.isBoosted && (
          <span className="flex items-center gap-1.5 text-amber-300/80">
            <Zap size={12} />
            Boosted
          </span>
        )}
        {job.source === 'bdjobs' && (
          <span className="rounded bg-white/[0.07] px-1.5 py-0.5 text-[10px] tracking-wide text-white/50">
            bdjobs
          </span>
        )}
      </div>

      {job.matchPercentage > 0 && (
        <div className="mt-4">
          <div className="mb-1 flex justify-between text-[10px] uppercase tracking-wider text-white/35">
            <span>Profile match</span>
            <span>{job.matchPercentage}%</span>
          </div>
          <div className="h-1 overflow-hidden rounded-full bg-white/10">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${job.matchPercentage}%` }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
              className="h-full rounded-full"
              style={{ background: meta.color, boxShadow: `0 0 10px ${meta.glow}` }}
            />
          </div>
        </div>
      )}

      <div className="mt-4 flex items-center gap-2 border-t border-white/[0.07] pt-3">
        <select
          value={job.status}
          onChange={(e) => onStatusChange(job._id, e.target.value as JobStatus)}
          aria-label={`Status for ${job.position}`}
          className="flex-1 cursor-pointer rounded-lg border border-white/10 bg-slate-900/80 px-2.5 py-1.5 text-xs text-white/80 outline-none transition-colors focus:border-white/30"
        >
          {(Object.keys(STATUS_META) as JobStatus[]).map((s) => (
            <option key={s} value={s} className="bg-slate-900">
              {STATUS_META[s].label}
            </option>
          ))}
        </select>

        {job.link && (
          <a
            href={job.link}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open job posting"
            className="rounded-lg border border-white/10 p-1.5 text-white/50 transition-colors hover:border-white/25 hover:text-white"
          >
            <ExternalLink size={14} />
          </a>
        )}

        <button
          onClick={() => onDelete(job._id)}
          aria-label={`Delete ${job.position}`}
          className="rounded-lg border border-white/10 p-1.5 text-white/50 transition-colors hover:border-red-500/50 hover:bg-red-500/10 hover:text-red-400"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </motion.article>
  );
}
