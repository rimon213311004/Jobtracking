'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import type { Job, JobStatus } from '@/lib/types';
import { STATUS_META } from '@/lib/types';

interface Props {
  open: boolean;
  onClose: () => void;
  onCreate: (data: Partial<Job>) => Promise<unknown>;
}

const FIELD =
  'w-full rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2.5 text-sm text-white outline-none transition-colors placeholder:text-white/30 focus:border-blue-400/60 focus:bg-white/[0.08]';

export default function AddJobModal({ open, onClose, onCreate }: Props) {
  const [form, setForm] = useState({
    company: '',
    position: '',
    status: 'applied' as JobStatus,
    location: '',
    salary: '',
    link: '',
    notes: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await onCreate(form);
      setForm({ company: '', position: '', status: 'applied', location: '', salary: '', link: '', notes: '' });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        >
          <motion.form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.9, y: 40, rotateX: -14 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 20 }}
            transition={{ type: 'spring', stiffness: 150, damping: 20 }}
            style={{ transformStyle: 'preserve-3d', perspective: 1200 }}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-white/12 bg-slate-950/95 p-6 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)]"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Add application</h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="rounded-lg p-1.5 text-white/50 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3">
              <input required placeholder="Company *" value={form.company} onChange={set('company')} className={FIELD} />
              <input required placeholder="Position *" value={form.position} onChange={set('position')} className={FIELD} />

              <div className="grid grid-cols-2 gap-3">
                <select value={form.status} onChange={set('status')} aria-label="Status" className={FIELD}>
                  {(Object.keys(STATUS_META) as JobStatus[]).map((s) => (
                    <option key={s} value={s} className="bg-slate-900">
                      {STATUS_META[s].label}
                    </option>
                  ))}
                </select>
                <input placeholder="Location" value={form.location} onChange={set('location')} className={FIELD} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input placeholder="Salary" value={form.salary} onChange={set('salary')} className={FIELD} />
                <input placeholder="Job link" value={form.link} onChange={set('link')} className={FIELD} />
              </div>

              <textarea placeholder="Notes" rows={3} value={form.notes} onChange={set('notes')} className={`${FIELD} resize-none`} />
            </div>

            {error && <p className="mt-3 text-sm text-red-400">{error}</p>}

            <button
              type="submit"
              disabled={saving}
              className="mt-5 w-full rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 py-2.5 text-sm font-semibold text-white shadow-[0_10px_30px_-8px_rgba(59,130,246,0.8)] transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {saving ? 'Saving…' : 'Save application'}
            </button>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
