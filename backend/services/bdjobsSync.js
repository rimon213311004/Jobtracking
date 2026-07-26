const Job = require('../models/Job');

const API_URL =
  'https://useractivitysubsystem.bdjobs.com/api/AppliedJob/GetApplyPositionInfoV1';
const PAGE_SIZE = 100;

function buildCookieHeader() {
  const { BDJOBS_ACCESS_TOKEN, BDJOBS_REFRESH_TOKEN, BDJOBS_USER_ID, BDJOBS_GID } = process.env;
  return [
    `AccessTokenForJobseeker=${BDJOBS_ACCESS_TOKEN}`,
    `RefreshTokenForJobseeker=${BDJOBS_REFRESH_TOKEN}`,
    `MybdjobsUserId=${BDJOBS_USER_ID}`,
    `MybdjobsGId=${encodeURIComponent(BDJOBS_GID)}`,
    'IsBdjobsPro=True',
    'MybdjobsLoggedIn=RefreshTokenForJobseeker',
    'IsFromForJobseeker=Jobseeker',
  ].join('; ');
}

async function fetchPage(pageNumber) {
  const params = new URLSearchParams({
    UserGuid: process.env.BDJOBS_GID,
    Version: 'EN',
    PageNumber: String(pageNumber),
    NoOfRecordPerPage: String(PAGE_SIZE),
  });

  const res = await fetch(`${API_URL}?${params}`, {
    headers: {
      Authorization: `Bearer ${process.env.BDJOBS_ACCESS_TOKEN}`,
      Cookie: buildCookieHeader(),
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      Origin: 'https://mybdjobs.bdjobs.com',
      Referer: 'https://mybdjobs.bdjobs.com/',
    },
  });

  if (!res.ok) throw new Error(`bdjobs API returned HTTP ${res.status}`);

  const body = await res.json();
  // eventType 2 means bdjobs rejected the request (usually an expired cookie/token)
  if (body?.event?.eventType !== 1) {
    const msg = body?.event?.eventData?.[0]?.value || 'unknown error';
    throw new Error(`bdjobs API error: ${JSON.stringify(msg)}`);
  }

  const payload = body.event.eventData[0].value;
  const totalJobs = payload.common?.tottalNumberOfJob || 0;
  return {
    jobs: payload.data || [],
    // totalNumberOfPage is computed against bdjobs' own 20-row default, not our
    // PAGE_SIZE — following it walks past the end and the API answers eventType 2.
    totalPages: Math.max(1, Math.ceil(totalJobs / PAGE_SIZE)),
    totalJobs,
  };
}

// bdjobs reports application state across several flags; collapse them into our status enum.
function mapStatus(raw) {
  if (raw.recruitmentStatus) {
    const s = String(raw.recruitmentStatus).toLowerCase();
    if (s.includes('hire') || s.includes('offer')) return 'offer';
    if (s.includes('reject') || s.includes('not selected')) return 'rejected';
    if (s.includes('interview') || s.includes('shortlist')) return 'interview';
  }
  if (raw.invitaion === 1 || raw.isShortlistProcessStart === 1) return 'interview';
  return 'applied';
}

function parseDate(value) {
  if (!value) return undefined;
  const d = new Date(value);
  return isNaN(d.getTime()) ? undefined : d;
}

function toJobDoc(raw) {
  const salary =
    raw.minSalary > 0 && raw.maxSalary > 0
      ? `${raw.minSalary} - ${raw.maxSalary} BDT`
      : raw.minSalary > 0
        ? `${raw.minSalary}+ BDT`
        : raw.expectedSalary > 0
          ? `${raw.expectedSalary} BDT (expected)`
          : '';

  return {
    company: raw.companyName || 'Unknown Company',
    position: raw.title || 'Unknown Position',
    status: mapStatus(raw),
    location: 'Bangladesh',
    salary,
    link: raw.jobId ? `https://jobs.bdjobs.com/jobdetails.asp?id=${raw.jobId}` : '',
    appliedDate: parseDate(raw.appliedOn) || new Date(),
    source: 'bdjobs',
    applyId: raw.applyId,
    bdJobId: raw.jobId,
    deadline: parseDate(raw.deadline),
    viewedByEmployer: raw.viewedByEmployer === 'Yes',
    isBoosted: raw.isBoosted === 1,
    matchPercentage: raw.basicMatchingPercentage || 0,
    unreadMessageCount: raw.unreadMessageCount || 0,
  };
}

/**
 * Pulls applied jobs from bdjobs and upserts them into MongoDB.
 * Emits socket events only for genuinely new/changed rows so the UI
 * doesn't flash on every poll.
 */
async function syncBdjobs(io, { pages = null } = {}) {
  const first = await fetchPage(1);
  const pageCount = pages ? Math.min(pages, first.totalPages) : first.totalPages;

  let fetched = 0;
  let created = 0;
  let updated = 0;

  const upsertPage = async (rows) => {
    fetched += rows.length;
    for (const raw of rows) {
      if (!raw.applyId) continue;
      const doc = toJobDoc(raw);

      const existing = await Job.findOne({ applyId: doc.applyId });

      if (!existing) {
        const job = await Job.create(doc);
        created++;
        io?.emit('job:created', job);
        continue;
      }

      // Only write when a tracked field actually changed.
      const changed =
        existing.status !== doc.status ||
        existing.viewedByEmployer !== doc.viewedByEmployer ||
        existing.unreadMessageCount !== doc.unreadMessageCount ||
        existing.isBoosted !== doc.isBoosted;

      if (changed) {
        const job = await Job.findOneAndUpdate(
          { applyId: doc.applyId },
          doc,
          { returnDocument: 'after' }
        );
        updated++;
        io?.emit('job:updated', job);
      }
    }
  };

  await upsertPage(first.jobs);

  // Persist page by page: a failure on page 5 keeps pages 1-4 instead of losing the run.
  for (let p = 2; p <= pageCount; p++) {
    const page = await fetchPage(p);
    if (!page.jobs.length) break;
    await upsertPage(page.jobs);
  }

  const summary = {
    fetched,
    totalOnBdjobs: first.totalJobs,
    created,
    updated,
    syncedAt: new Date(),
  };

  io?.emit('sync:complete', summary);
  return summary;
}

function startAutoSync(io) {
  const minutes = Number(process.env.BDJOBS_SYNC_INTERVAL_MIN) || 5;

  const run = async () => {
    try {
      const result = await syncBdjobs(io);
      console.log(
        `[bdjobs] sync ok — ${result.created} new, ${result.updated} updated (${result.fetched} fetched)`
      );
    } catch (err) {
      console.error('[bdjobs] sync failed:', err.message);
      io?.emit('sync:error', { message: err.message });
    }
  };

  run();
  setInterval(run, minutes * 60 * 1000);
  console.log(`[bdjobs] auto-sync every ${minutes} min`);
}

module.exports = { syncBdjobs, startAutoSync };
