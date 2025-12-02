// src/models/DrillAttempt.js
const mongoose = require('mongoose');

const stepPerformanceSchema = new mongoose.Schema({
  stepNumber: Number,
  actionTaken: String,
  timeTaken: Number, // in seconds
  isCorrect: Boolean,
  pointsEarned: Number,
  feedback: String
});

const drillAttemptSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  drill: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Drill',
    required: true
  },
  institution: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Institution'
  },
  status: {
    type: String,
    enum: ['in_progress', 'completed', 'abandoned', 'failed'],
    default: 'in_progress'
  },
  score: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  totalPoints: {
    type: Number,
    default: 0
  },
  timeTaken: {
    type: Number, // in seconds
    default: 0
  },
  stepsCompleted: [stepPerformanceSchema],
  startedAt: {
    type: Date,
    default: Date.now
  },
  completedAt: Date,
  feedback: {
    userFeedback: String,
    systemFeedback: String,
    areasOfImprovement: [String]
  },
  deviceInfo: {
    platform: String,
    browser: String,
    isMobile: Boolean
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('DrillAttempt', drillAttemptSchema);