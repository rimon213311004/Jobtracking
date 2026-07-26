'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import { api, API_URL, AuthError, getToken } from './api';
import type { Job, Stats, SyncSummary } from './types';

const EMPTY_STATS: Stats = { saved: 0, applied: 0, interview: 0, offer: 0, rejected: 0, total: 0 };

function computeStats(jobs: Job[]): Stats {
  const stats = { ...EMPTY_STATS };
  for (const job of jobs) if (job.status in stats) stats[job.status]++;
  stats.total = jobs.length;
  return stats;
}

export interface LiveEvent {
  id: string;
  kind: 'created' | 'updated' | 'deleted' | 'sync';
  text: string;
}

export function useJobs(onExpired?: () => void) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [events, setEvents] = useState<LiveEvent[]>([]);
  const socketRef = useRef<Socket | null>(null);
  const eventSeq = useRef(0);

  // Kept in a ref so a caller passing an inline callback doesn't resubscribe the socket.
  const expiredRef = useRef(onExpired);
  useEffect(() => {
    expiredRef.current = onExpired;
  }, [onExpired]);

  const handleError = useCallback((err: unknown) => {
    if (err instanceof AuthError) {
      expiredRef.current?.();
      return;
    }
    setError(err instanceof Error ? err.message : 'Something went wrong');
  }, []);

  const pushEvent = useCallback((kind: LiveEvent['kind'], text: string) => {
    const id = `${Date.now()}-${eventSeq.current++}`;
    setEvents((prev) => [{ id, kind, text }, ...prev].slice(0, 6));
  }, []);

  useEffect(() => {
    let alive = true;

    api
      .getJobs()
      .then((data) => {
        if (alive) {
          setJobs(data);
          setError(null);
        }
      })
      .catch((err) => alive && handleError(err))
      .finally(() => alive && setLoading(false));

    const socket = io(API_URL, {
      transports: ['websocket', 'polling'],
      auth: { token: getToken() },
    });
    socketRef.current = socket;

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    socket.on('job:created', (job: Job) => {
      // Guard against duplicates: the creating client already inserted it optimistically.
      setJobs((prev) => (prev.some((j) => j._id === job._id) ? prev : [job, ...prev]));
      pushEvent('created', `New application · ${job.company}`);
    });

    socket.on('job:updated', (job: Job) => {
      setJobs((prev) => prev.map((j) => (j._id === job._id ? job : j)));
      pushEvent('updated', `Updated · ${job.company} → ${job.status}`);
    });

    socket.on('job:deleted', (id: string) => {
      setJobs((prev) => prev.filter((j) => j._id !== id));
      pushEvent('deleted', 'Application removed');
    });

    socket.on('sync:complete', (s: SyncSummary) => {
      pushEvent('sync', `bdjobs sync · ${s.created} new, ${s.updated} updated`);
    });

    socket.on('sync:error', (e: { message: string }) => {
      pushEvent('sync', `Sync failed · ${e.message}`);
    });

    return () => {
      alive = false;
      socket.disconnect();
    };
  }, [pushEvent, handleError]);

  const createJob = useCallback(async (data: Partial<Job>) => {
    const job = await api.createJob(data);
    setJobs((prev) => (prev.some((j) => j._id === job._id) ? prev : [job, ...prev]));
    return job;
  }, []);

  const updateJob = useCallback(async (id: string, data: Partial<Job>) => {
    const job = await api.updateJob(id, data);
    setJobs((prev) => prev.map((j) => (j._id === id ? job : j)));
    return job;
  }, []);

  const deleteJob = useCallback(async (id: string) => {
    await api.deleteJob(id);
    setJobs((prev) => prev.filter((j) => j._id !== id));
  }, []);

  const syncNow = useCallback(async () => {
    setSyncing(true);
    try {
      await api.syncBdjobs();
      const fresh = await api.getJobs();
      setJobs(fresh);
      setError(null);
    } catch (err) {
      if (err instanceof AuthError) {
        expiredRef.current?.();
        return;
      }
      const message = err instanceof Error ? err.message : 'Sync failed';
      setError(message);
      pushEvent('sync', `Sync failed · ${message}`);
    } finally {
      setSyncing(false);
    }
  }, [pushEvent]);

  return {
    jobs,
    stats: computeStats(jobs),
    loading,
    connected,
    error,
    syncing,
    events,
    createJob,
    updateJob,
    deleteJob,
    syncNow,
  };
}
