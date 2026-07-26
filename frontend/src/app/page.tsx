'use client';

import dynamic from 'next/dynamic';
import { useCallback, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarDays, Eye, LayoutGrid, LogOut, Plus, RefreshCw, Search } from 'lucide-react';
import { useJobs } from '@/lib/useJobs';
import { useAuth } from '@/lib/useAuth';
import type { JobStatus } from '@/lib/types';
import StatCards from '@/components/StatCards';
import JobCard from '@/components/JobCard';
import AddJobModal from '@/components/AddJobModal';
import LoginScreen from '@/components/LoginScreen';
import MonthlyTimeline from '@/components/MonthlyTimeline';
import EmployerInterest from '@/components/EmployerInterest';
import Footer from '@/components/Footer';

// WebGL can't render on the server, so the scene is client-only.
const HeroScene = dynamic(() => import('@/components/HeroScene'), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse rounded-full bg-blue-500/5" />,
});

type View = 'grid' | 'months' | 'interest';

function Dashboard({ onLogout }: { onLogout: () => void }) {
  const { jobs, stats, loading, connected, error, syncing, events, createJob, updateJob, deleteJob, syncNow } =
    useJobs(onLogout);
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [view, setView] = useState<View>('grid');
  const [modalOpen, setModalOpen] = useState(false);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jobs.filter((job) => {
      if (filter !== 'all' && job.status !== filter) return false;
      if (!q) return true;
      return (
        job.company.toLowerCase().includes(q) ||
        job.position.toLowerCase().includes(q) ||
        (job.location || '').toLowerCase().includes(q)
      );
    });
  }, [jobs, filter, query]);

  return (
    <main className="relative min-h-dvh overflow-x-hidden bg-slate-950 text-white">
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute left-1/4 top-0 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-blue-600/20 blur-[130px]" />
        <div className="absolute right-0 top-1/3 h-[380px] w-[380px] rounded-full bg-violet-600/20 blur-[130px]" />
        <div className="absolute bottom-0 left-1/3 h-[320px] w-[320px] rounded-full bg-emerald-500/10 blur-[130px]" />
      </div>

      <header className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 pt-5 sm:px-6">
        <span className="text-sm font-semibold tracking-tight text-white/80">JobTrack</span>
        <button
          onClick={onLogout}
          className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-white/60 backdrop-blur-xl transition-colors hover:border-white/25 hover:text-white"
        >
          <LogOut size={13} /> Sign out
        </button>
      </header>

      <section className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 pb-8 pt-6 sm:px-6 lg:grid-cols-2 lg:gap-4 lg:pt-10">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="order-2 lg:order-1"
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.05] px-3 py-1.5 backdrop-blur-xl">
            <span className={`relative flex h-2 w-2 ${connected ? '' : 'opacity-50'}`}>
              {connected && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              )}
              <span className={`relative inline-flex h-2 w-2 rounded-full ${connected ? 'bg-emerald-400' : 'bg-amber-400'}`} />
            </span>
            <span className="text-xs font-medium tracking-wide text-white/70">
              {connected ? 'Live · syncing from bdjobs' : 'Connecting…'}
            </span>
          </div>

          <h1 className="text-[2rem] font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            <span className="bg-gradient-to-r from-white via-blue-100 to-violet-200 bg-clip-text text-transparent">
              My career,
            </span>
            <br />
            <span className="bg-gradient-to-r from-blue-400 via-violet-400 to-emerald-400 bg-clip-text text-transparent">
              my choice.
            </span>
          </h1>

          <p className="mt-5 max-w-md text-sm leading-relaxed text-white/55 sm:text-base">
            This is my personal JobTracker website😊
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <button
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-semibold shadow-[0_12px_35px_-10px_rgba(59,130,246,0.9)] transition-transform hover:scale-[1.03] active:scale-95"
            >
              <Plus size={16} /> Add application
            </button>
            <button
              onClick={syncNow}
              disabled={syncing}
              className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-white/[0.05] px-5 py-2.5 text-sm font-semibold backdrop-blur-xl transition-colors hover:border-white/25 hover:bg-white/[0.09] disabled:opacity-50"
            >
              <RefreshCw size={16} className={syncing ? 'animate-spin' : ''} />
              {syncing ? 'Syncing…' : 'Sync bdjobs'}
            </button>
          </div>

          <div className="mt-6 h-24">
            <AnimatePresence mode="popLayout">
              {events.slice(0, 3).map((ev) => (
                <motion.div
                  key={ev.id}
                  layout
                  initial={{ opacity: 0, x: -20, height: 0 }}
                  animate={{ opacity: 1, x: 0, height: 'auto' }}
                  exit={{ opacity: 0, x: 20, height: 0 }}
                  className="mb-1.5 flex items-center gap-2 text-xs text-white/45"
                >
                  <span className="h-1 w-1 rounded-full bg-emerald-400" />
                  {ev.text}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </motion.div>

        <div className="order-1 h-[240px] w-full sm:h-[380px] lg:order-2 lg:h-[520px]">
          <HeroScene stats={stats} />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6">
        <StatCards stats={stats} active={filter} onSelect={setFilter} />

        <div className="my-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-xs">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/35" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search company, role or location…"
              className="w-full rounded-xl border border-white/10 bg-white/[0.05] py-2.5 pl-9 pr-3 text-sm outline-none backdrop-blur-xl transition-colors placeholder:text-white/30 focus:border-blue-400/60"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end sm:gap-4">
            <div className="inline-flex rounded-xl border border-white/10 bg-white/[0.05] p-1 backdrop-blur-xl">
              {(
                [
                  { key: 'grid', label: 'Cards', icon: LayoutGrid },
                  { key: 'months', label: 'By month', icon: CalendarDays },
                  { key: 'interest', label: 'Interest', icon: Eye },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setView(tab.key)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    view === tab.key
                      ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white'
                      : 'text-white/50 hover:text-white/80'
                  }`}
                >
                  <tab.icon size={13} />
                  {tab.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-white/40">
              Showing {visible.length} of {jobs.length} applications
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error} — is the backend running?
          </div>
        )}

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-52 animate-pulse rounded-2xl border border-white/[0.07] bg-white/[0.03]" />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/12 py-20 text-center">
            <p className="text-white/50">No applications match this view.</p>
          </div>
        ) : view === 'months' ? (
          <MonthlyTimeline jobs={visible} />
        ) : view === 'interest' ? (
          <EmployerInterest jobs={visible} />
        ) : (
          <motion.div layout className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {visible.map((job, i) => (
                <JobCard
                  key={job._id}
                  job={job}
                  index={i}
                  onStatusChange={(id, status: JobStatus) => updateJob(id, { status })}
                  onDelete={deleteJob}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </section>

      <Footer />

      <AddJobModal open={modalOpen} onClose={() => setModalOpen(false)} onCreate={createJob} />
    </main>
  );
}

export default function Home() {
  const { authed, login, logout } = useAuth();

  const handleLogin = useCallback(
    async (email: string, password: string) => {
      await login(email, password);
    },
    [login]
  );

  if (!authed) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  // Remount the dashboard on each session so no stale data survives a sign-out.
  return <Dashboard key="dashboard" onLogout={logout} />;
}
