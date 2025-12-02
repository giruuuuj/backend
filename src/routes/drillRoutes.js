// src/routes/drillRoutes.js
const express = require('express');
const router = express.Router();
const {
  getDrills,
  getDrill,
  startDrillAttempt,
  updateDrillAttempt,
  createDrill
} = require('../controllers/drillController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .get(getDrills)
  .post(protect, authorize('admin', 'teacher'), createDrill);

router.route('/:id')
  .get(getDrill);

router.route('/:id/start')
  .post(protect, startDrillAttempt);

router.route('/:id/attempt/:attemptId')
  .put(protect, updateDrillAttempt);

module.exports = router;