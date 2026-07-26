'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Building2, ChevronDown, MapPin } from 'lucide-react';
import type { Job } from '@/lib/types';
import { STATUS_META } from '@/lib/types';

interface MonthGroup {
  key: string;
  label: string;
  jobs: Job[];
}

function groupByMonth(jobs: Job[]): MonthGroup[] {
  const groups = new Map<string, MonthGroup>();

  for (const job of jobs) {
    const date = new Date(job.appliedDate);
    if (isNaN(date.getTime())) continue;

    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    let group = groups.get(key);
    if (!group) {
      group = {
        key,
        label: date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }),
        jobs: [],
      };
      groups.set(key, group);
    }
    group.jobs.push(job);
  }

  const sorted = [...groups.values()].sort((a, b) => b.key.localeCompare(a.key));
  for (const group of sorted) {
    group.jobs.sort(
      (a, b) => new Date(b.appliedDate).getTime() - new Date(a.appliedDate).getTime()
    );
  }
  return sorted;
}

function MonthRow({ job }: { job: Job }) {
  const meta = STATUS_META[job.status] ?? STATUS_META.applied;
  const day = new Date(job.appliedDate).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
  });

  return (
    <div className="flex flex-col gap-2 border-t border-white/[0.06] px-4 py-3 sm:flex-row sm:items-center sm:gap-4 sm:px-5">
      <span className="shrink-0 text-xs tabular-nums text-white/35 sm:w-16">{day}</span>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-white/90" title={job.position}>
          {job.position}
        </p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/45">
          <span className="flex min-w-0 items-center gap-1.5">
            <Building2 size={11} className="shrink-0" />
            <span className="truncate">{job.company}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin size={11} className="shrink-0" />
            {job.location || 'Bangladesh'}
          </span>
        </p>
      </div>

      <span
        className="shrink-0 self-start rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider sm:self-auto"
        style={{
          color: meta.color,
          borderColor: `${meta.color}55`,
          background: `${meta.color}14`,
        }}
      >
        {meta.label}
      </span>
    </div>
  );
}

export default function MonthlyTimeline({ jobs }: { jobs: Job[] }) {
  const months = useMemo(() => groupByMonth(jobs), [jobs]);
  const [open, setOpen] = useState<string | null>(months[0]?.key ?? null);

  if (!months.length) {
    return (
      <div className="rounded-2xl border border-dashed border-white/12 py-16 text-center text-white/45">
        No applications to chart yet.
      </div>
    );
  }

  const busiest = Math.max(...months.map((m) => m.jobs.length));

  return (
    <div className="space-y-3">
      {months.map((month, i) => {
        const isOpen = open === month.key;
        return (
          <motion.section
            key={month.key}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(i * 0.04, 0.3) }}
            className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-xl"
          >
            <button
              onClick={() => setOpen(isOpen ? null : month.key)}
              aria-expanded={isOpen}
              className="flex w-full items-center gap-3 px-4 py-4 text-left transition-colors hover:bg-white/[0.03] sm:gap-4 sm:px-5"
            >
              <ChevronDown
                size={16}
                className={`shrink-0 text-white/40 transition-transform ${isOpen ? 'rotate-180' : ''}`}
              />

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-white/90">{month.label}</p>
                <div className="mt-2 h-1 w-full max-w-xs overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(month.jobs.length / busiest) * 100}%` }}
                    transition={{ duration: 0.7, ease: 'easeOut' }}
                    className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500"
                  />
                </div>
              </div>

              <span className="shrink-0 text-right">
                <span className="block text-xl font-bold tabular-nums text-white/90 sm:text-2xl">
                  {month.jobs.length}
                </span>
                <span className="text-[10px] uppercase tracking-widest text-white/35">
                  {month.jobs.length === 1 ? 'apply' : 'applies'}
                </span>
              </span>
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: 'easeOut' }}
                  className="overflow-hidden"
                >
                  {month.jobs.map((job) => (
                    <MonthRow key={job._id} job={job} />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.section>
        );
      })}
    </div>
  );
}
