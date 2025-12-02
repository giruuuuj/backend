// src/routes/index.js
const express = require('express');
const router = express.Router();

// Import route files
const authRoutes = require('./authRoutes');
const moduleRoutes = require('./moduleRoutes');
const drillRoutes = require('./drillRoutes');
const alertRoutes = require('./alertRoutes');
const dashboardRoutes = require('./dashboardRoutes');
const systemRoutes = require('./systemRoutes');

// Mount routes
router.use('/auth', authRoutes);
router.use('/modules', moduleRoutes);
router.use('/drills', drillRoutes);
router.use('/alerts', alertRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/system', systemRoutes);

module.exports = router;
