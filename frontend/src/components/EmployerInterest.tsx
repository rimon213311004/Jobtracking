'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Building2, Eye, MapPin, Sparkles, Star } from 'lucide-react';
import type { Job } from '@/lib/types';
import { STATUS_META } from '@/lib/types';

// bdjobs signals interest two ways: the employer opened the profile, or moved
// the application into a shortlist/interview stage.
const isShortlisted = (job: Job) => job.status === 'interview' || job.status === 'offer';
const hasInterest = (job: Job) => job.viewedByEmployer || isShortlisted(job);

function InterestRow({ job }: { job: Job }) {
  const meta = STATUS_META[job.status] ?? STATUS_META.applied;
  const shortlisted = isShortlisted(job);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-xl transition-colors hover:border-white/20 sm:flex-row sm:items-center sm:gap-4"
    >
      <div
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
        style={{
          background: shortlisted ? 'rgba(245,158,11,0.14)' : 'rgba(56,189,248,0.12)',
          color: shortlisted ? '#f59e0b' : '#38bdf8',
        }}
      >
        {shortlisted ? <Star size={17} /> : <Eye size={17} />}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-white/90" title={job.company}>
          {job.company}
        </p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/45">
          <span className="flex min-w-0 items-center gap-1.5">
            <Building2 size={11} className="shrink-0" />
            <span className="truncate">{job.position}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin size={11} className="shrink-0" />
            {job.location || 'Bangladesh'}
          </span>
        </p>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {job.viewedByEmployer && (
          <span className="rounded-full border border-sky-400/40 bg-sky-400/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-sky-300">
            Viewed profile
          </span>
        )}
        {shortlisted && (
          <span className="rounded-full border border-amber-400/40 bg-amber-400/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-amber-300">
            Shortlisted
          </span>
        )}
        <span
          className="rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider"
          style={{ color: meta.color, borderColor: `${meta.color}55`, background: `${meta.color}14` }}
        >
          {meta.label}
        </span>
      </div>
    </motion.div>
  );
}

export default function EmployerInterest({ jobs }: { jobs: Job[] }) {
  const { interested, viewedCount, shortlistedCount } = useMemo(() => {
    const interested = jobs.filter(hasInterest).sort((a, b) => {
      // Shortlists outrank plain profile views, then most recent first.
      const rank = Number(isShortlisted(b)) - Number(isShortlisted(a));
      if (rank !== 0) return rank;
      return new Date(b.appliedDate).getTime() - new Date(a.appliedDate).getTime();
    });

    return {
      interested,
      viewedCount: jobs.filter((j) => j.viewedByEmployer).length,
      shortlistedCount: jobs.filter(isShortlisted).length,
    };
  }, [jobs]);

  if (!interested.length) {
    return (
      <div className="rounded-2xl border border-dashed border-white/12 py-16 text-center text-white/45">
        No employer has opened your profile yet.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-sky-400/25 bg-sky-400/[0.07] p-4 backdrop-blur-xl">
          <p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-widest text-sky-300/80">
            <Eye size={13} /> Viewed your profile
          </p>
          <p className="mt-1 text-3xl font-bold tabular-nums text-sky-300">{viewedCount}</p>
        </div>
        <div className="rounded-2xl border border-amber-400/25 bg-amber-400/[0.07] p-4 backdrop-blur-xl">
          <p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-widest text-amber-300/80">
            <Sparkles size={13} /> Shortlisted you
          </p>
          <p className="mt-1 text-3xl font-bold tabular-nums text-amber-300">{shortlistedCount}</p>
        </div>
      </div>

      <div className="space-y-2.5">
        {interested.map((job) => (
          <InterestRow key={job._id} job={job} />
        ))}
      </div>
    </div>
  );
}
