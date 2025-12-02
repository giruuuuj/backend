// src/routes/dashboardRoutes.js
const express = require('express');
const router = express.Router();
const {
  getUserDashboardStats,
  getAdminDashboardStats
} = require('../controllers/dashboardController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/user-stats', protect, getUserDashboardStats);
router.get('/admin-stats', protect, authorize('admin'), getAdminDashboardStats);

module.exports = router;