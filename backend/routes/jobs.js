const express = require('express');
const Job = require('../models/Job');

module.exports = (io) => {
  const router = express.Router();

  // GET /api/jobs — all jobs, newest first
  router.get('/', async (req, res) => {
    try {
      const jobs = await Job.find().sort({ createdAt: -1 });
      res.json(jobs);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // GET /api/jobs/stats — counts per status
  router.get('/stats', async (req, res) => {
    try {
      const agg = await Job.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]);
      const stats = { saved: 0, applied: 0, interview: 0, offer: 0, rejected: 0 };
      agg.forEach((s) => {
        if (s._id in stats) stats[s._id] = s.count;
      });
      stats.total = Object.values(stats).reduce((a, b) => a + b, 0);
      res.json(stats);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // POST /api/jobs — create
  router.post('/', async (req, res) => {
    try {
      const job = await Job.create(req.body);
      io.emit('job:created', job);
      res.status(201).json(job);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  // PUT /api/jobs/:id — update
  router.put('/:id', async (req, res) => {
    try {
      const job = await Job.findByIdAndUpdate(req.params.id, req.body, {
        returnDocument: 'after',
        runValidators: true,
      });
      if (!job) return res.status(404).json({ error: 'Job not found' });
      io.emit('job:updated', job);
      res.json(job);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  // DELETE /api/jobs/:id — delete
  router.delete('/:id', async (req, res) => {
    try {
      const job = await Job.findByIdAndDelete(req.params.id);
      if (!job) return res.status(404).json({ error: 'Job not found' });
      io.emit('job:deleted', job._id);
      res.json({ success: true, id: job._id });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  return router;
};
