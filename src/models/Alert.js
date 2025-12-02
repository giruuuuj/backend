// src/models/Alert.js
const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please enter alert title']
  },
  description: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['earthquake', 'flood', 'fire', 'cyclone', 'tsunami', 'landslide', 'heatwave', 'warning', 'info'],
    required: true
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  source: {
    type: String,
    enum: ['imd', 'ndma', 'local_admin', 'system', 'user'],
    default: 'system'
  },
  location: {
    name: String,
    coordinates: {
      lat: Number,
      lng: Number
    },
    radius: Number // in kilometers
  },
  affectedRegions: [String],
  issuedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  issuedAt: {
    type: Date,
    default: Date.now
  },
  expiresAt: Date,
  isActive: {
    type: Boolean,
    default: true
  },
  actions: [{
    title: String,
    description: String,
    priority: {
      type: String,
      enum: ['immediate', 'soon', 'when_possible']
    }
  }],
  attachments: [{
    type: { type: String },
    url: String,
    name: String
  }],
  notifications: {
    emailSent: { type: Boolean, default: false },
    smsSent: { type: Boolean, default: false },
    pushSent: { type: Boolean, default: false }
  },
  recipients: {
    allUsers: { type: Boolean, default: false },
    institutions: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Institution'
    }],
    users: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
    roles: [String]
  },
  metadata: {
    views: { type: Number, default: 0 },
    acknowledgements: { type: Number, default: 0 }
  }
}, {
  timestamps: true
});

// Index for geospatial queries
alertSchema.index({ 'location.coordinates': '2dsphere' });

module.exports = mongoose.model('Alert', alertSchema);