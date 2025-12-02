// src/models/Institution.js
const mongoose = require('mongoose');

const institutionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please enter institution name'],
    unique: true
  },
  type: {
    type: String,
    enum: ['school', 'college', 'university', 'training_center'],
    required: true
  },
  address: {
    street: String,
    city: String,
    state: String,
    country: {
      type: String,
      default: 'India'
    },
    pincode: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  contact: {
    phone: String,
    email: String,
    website: String
  },
  admin: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  totalStudents: {
    type: Number,
    default: 0
  },
  totalStaff: {
    type: Number,
    default: 0
  },
  disasterTypes: [{
    type: String,
    enum: ['earthquake', 'flood', 'fire', 'cyclone', 'landslide', 'tsunami']
  }],
  emergencyPlans: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'EmergencyPlan'
  }],
  preparednessScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  lastDrillDate: Date,
  nextDrillDate: Date,
  isActive: {
    type: Boolean,
    default: true
  },
  features: {
    virtualDrills: { type: Boolean, default: true },
    realTimeAlerts: { type: Boolean, default: true },
    parentPortal: { type: Boolean, default: false }
  },
  settings: {
    autoDrillSchedule: { type: Boolean, default: true },
    drillFrequency: {
      type: String,
      enum: ['weekly', 'monthly', 'quarterly', 'biannually'],
      default: 'monthly'
    }
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Institution', institutionSchema);