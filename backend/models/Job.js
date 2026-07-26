const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    company: { type: String, required: true, trim: true },
    position: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['saved', 'applied', 'interview', 'offer', 'rejected'],
      default: 'applied',
    },
    location: { type: String, default: 'Bangladesh', trim: true },
    jobType: {
      type: String,
      enum: ['full-time', 'part-time', 'contract', 'internship', 'freelance'],
      default: 'full-time',
    },
    salary: { type: String, default: '' },
    link: { type: String, default: '' },
    notes: { type: String, default: '' },
    appliedDate: { type: Date, default: Date.now },

    // --- bdjobs sync fields ---
    source: { type: String, enum: ['manual', 'bdjobs'], default: 'manual' },
    // applyId uniquely identifies a bdjobs application; sparse so manual jobs (no applyId) don't collide
    applyId: { type: Number, unique: true, sparse: true },
    bdJobId: { type: Number },
    deadline: { type: Date },
    viewedByEmployer: { type: Boolean, default: false },
    isBoosted: { type: Boolean, default: false },
    matchPercentage: { type: Number, default: 0 },
    unreadMessageCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

jobSchema.index({ status: 1, appliedDate: -1 });

module.exports = mongoose.model('Job', jobSchema);
