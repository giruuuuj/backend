// src/models/Drill.js
const mongoose = require('mongoose');

const drillStepSchema = new mongoose.Schema({
  stepNumber: Number,
  title: String,
  description: String,
  instruction: String,
  expectedAction: String,
  timeLimit: Number, // in seconds
  points: Number
});

const drillSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please enter drill title']
  },
  description: String,
  type: {
    type: String,
    enum: ['earthquake', 'fire', 'flood', 'evacuation', 'lockdown', 'first-aid'],
    required: true
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner'
  },
  estimatedDuration: {
    type: Number, // in minutes
    required: true
  },
  steps: [drillStepSchema],
  instructions: {
    preDrill: [String],
    duringDrill: [String],
    postDrill: [String]
  },
  safetyInstructions: [String],
  targetAudience: [{
    type: String,
    enum: ['student', 'teacher', 'staff', 'all']
  }],
  isVirtual: {
    type: Boolean,
    default: true
  },
  isScheduled: {
    type: Boolean,
    default: false
  },
  schedule: {
    startDate: Date,
    endDate: Date,
    recurrence: {
      type: String,
      enum: ['once', 'daily', 'weekly', 'monthly', 'yearly']
    }
  },
  institution: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Institution'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  metadata: {
    attempts: { type: Number, default: 0 },
    averageScore: { type: Number, default: 0 },
    averageTime: { type: Number, default: 0 }
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Drill', drillSchema);