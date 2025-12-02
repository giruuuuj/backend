// src/routes/alertRoutes.js
const express = require('express');
const router = express.Router();
const {
  getAlerts,
  getAlert,
  createAlert,
  updateAlert,
  acknowledgeAlert,
  getAlertsByLocation
} = require('../controllers/alertController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .get(getAlerts)
  .post(protect, authorize('admin', 'teacher'), createAlert);

router.route('/:id')
  .get(getAlert)
  .put(protect, authorize('admin'), updateAlert);

router.route('/:id/acknowledge')
  .post(protect, acknowledgeAlert);

router.route('/location')
  .get(getAlertsByLocation);

module.exports = router;