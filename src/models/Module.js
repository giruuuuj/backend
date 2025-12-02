// src/models/Module.js
const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['video', 'reading', 'quiz', 'interactive'],
    required: true
  },
  content: {
    url: String,
    text: String,
    duration: Number, // in minutes
    resources: [{
      type: { type: String },
      url: String,
      title: String
    }]
  },
  quiz: {
    questions: [{
      question: String,
      options: [String],
      correctAnswer: Number,
      explanation: String
    }],
    passingScore: {
      type: Number,
      default: 70
    }
  },
  order: {
    type: Number,
    required: true
  },
  isLocked: {
    type: Boolean,
    default: false
  }
});

const moduleSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please enter module title']
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['earthquake', 'fire', 'flood', 'first-aid', 'general-safety', 'cyclone', 'tsunami'],
    required: true
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner'
  },
  targetAudience: [{
    type: String,
    enum: ['student', 'teacher', 'parent', 'staff']
  }],
  thumbnail: {
    type: String,
    default: 'default-module.png'
  },
  estimatedDuration: {
    type: Number, // in minutes
    required: true
  },
  lessons: [lessonSchema],
  prerequisites: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Module'
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  completionCriteria: {
    type: String,
    enum: ['all_lessons', 'quiz_passed', 'time_spent'],
    default: 'all_lessons'
  },
  regionSpecific: [{
    type: String,
    enum: ['north', 'south', 'east', 'west', 'coastal', 'hilly', 'urban', 'rural']
  }],
  languages: [{
    type: String,
    default: ['en']
  }],
  metadata: {
    views: { type: Number, default: 0 },
    completions: { type: Number, default: 0 },
    averageScore: { type: Number, default: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 }
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Module', moduleSchema);