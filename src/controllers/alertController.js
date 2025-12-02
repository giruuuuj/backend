// src/controllers/alertController.js
const Alert = require('../models/Alert');
const User = require('../models/User');
const Institution = require('../models/Institution');
const { sendAlertNotification } = require('../utils/sendEmail');

// @desc    Get all alerts
// @route   GET /api/alerts
// @access  Public
const getAlerts = async (req, res) => {
  try {
    const { type, severity, active, page = 1, limit = 10 } = req.query;
    
    const query = {};
    
    if (type) query.type = type;
    if (severity) query.severity = severity;
    if (active === 'true') query.isActive = true;
    if (active === 'false') query.isActive = false;

    // For non-admin users, show only relevant alerts
    if (req.user && req.user.role !== 'admin') {
      query.$or = [
        { 'recipients.allUsers': true },
        { 'recipients.roles': req.user.role },
        { 'recipients.institutions': req.user.institutionId },
        { 'recipients.users': req.user.id }
      ];
    }

    const alerts = await Alert.find(query)
      .populate('issuedBy', 'name email')
      .populate('recipients.institutions', 'name')
      .sort({ issuedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Alert.countDocuments(query);

    res.json({
      success: true,
      count: alerts.length,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      data: alerts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single alert
// @route   GET /api/alerts/:id
// @access  Public
const getAlert = async (req, res) => {
  try {
    const alert = await Alert.findById(req.params.id)
      .populate('issuedBy', 'name email')
      .populate('recipients.institutions', 'name');

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found'
      });
    }

    // Increment view count
    alert.metadata.views += 1;
    await alert.save();

    res.json({
      success: true,
      data: alert
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create alert (admin/teacher)
// @route   POST /api/alerts
// @access  Private/Admin/Teacher
const createAlert = async (req, res) => {
  try {
    const {
      title,
      description,
      type,
      severity,
      location,
      affectedRegions,
      actions,
      recipients
    } = req.body;

    const alert = await Alert.create({
      title,
      description,
      type,
      severity,
      location,
      affectedRegions,
      actions,
      recipients,
      issuedBy: req.user.id,
      issuedAt: new Date()
    });

    // Send notifications to recipients
    if (alert.recipients.allUsers || alert.recipients.roles || alert.recipients.institutions) {
      const userQuery = {};
      
      if (alert.recipients.allUsers) {
        // Send to all users
      } else {
        if (alert.recipients.roles) {
          userQuery.role = { $in: alert.recipients.roles };
        }
        if (alert.recipients.institutions) {
          userQuery.institutionId = { $in: alert.recipients.institutions };
        }
      }

      const users = await User.find(userQuery);
      await sendAlertNotification(alert, users);

      // Update notification status
      alert.notifications.emailSent = true;
      await alert.save();
    }

    // Emit real-time alert via Socket.IO
    req.io.emit('new-alert', alert);

    res.status(201).json({
      success: true,
      message: 'Alert created and notifications sent',
      data: alert
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update alert (admin only)
// @route   PUT /api/alerts/:id
// @access  Private/Admin
const updateAlert = async (req, res) => {
  try {
    const alert = await Alert.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found'
      });
    }

    res.json({
      success: true,
      message: 'Alert updated successfully',
      data: alert
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Acknowledge alert
// @route   POST /api/alerts/:id/acknowledge
// @access  Private
const acknowledgeAlert = async (req, res) => {
  try {
    const alert = await Alert.findById(req.params.id);
    
    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found'
      });
    }

    alert.metadata.acknowledgements += 1;
    await alert.save();

    res.json({
      success: true,
      message: 'Alert acknowledged'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get alerts by location
// @route   GET /api/alerts/location
// @access  Public
const getAlertsByLocation = async (req, res) => {
  try {
    const { lat, lng, radius = 50 } = req.query; // radius in km
    
    if (!lat || !lng) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    const alerts = await Alert.find({
      isActive: true,
      'location.coordinates': {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: radius * 1000 // Convert km to meters
        }
      }
    }).sort({ severity: -1, issuedAt: -1 });

    res.json({
      success: true,
      count: alerts.length,
      data: alerts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  getAlerts,
  getAlert,
  createAlert,
  updateAlert,
  acknowledgeAlert,
  getAlertsByLocation
};