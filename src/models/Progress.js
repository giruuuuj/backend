// src/models/Progress.js
const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  module: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Module',
    required: true
  },
  institution: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Institution'
  },
  status: {
    type: String,
    enum: ['not_started', 'in_progress', 'completed', 'locked'],
    default: 'not_started'
  },
  progress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  currentLesson: {
    type: Number,
    default: 0
  },
  lessonsCompleted: [{
    lessonId: mongoose.Schema.Types.ObjectId,
    completedAt: Date,
    score: Number,
    timeSpent: Number // in minutes
  }],
  quizScores: [{
    attempt: Number,
    score: Number,
    totalQuestions: Number,
    correctAnswers: Number,
    completedAt: Date,
    timeTaken: Number // in seconds
  }],
  totalTimeSpent: {
    type: Number,
    default: 0 // in minutes
  },
  startedAt: Date,
  completedAt: Date,
  lastAccessed: Date,
  certificateIssued: {
    type: Boolean,
    default: false
  },
  certificateId: String
}, {
  timestamps: true
});

// Compound index for unique user-module combination
progressSchema.index({ user: 1, module: 1 }, { unique: true });

module.exports = mongoose.model('Progress', progressSchema);