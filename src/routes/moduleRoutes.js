// src/routes/moduleRoutes.js
const express = require('express');
const router = express.Router();
const {
  getModules,
  getModule,
  updateModuleProgress,
  createModule,
  updateModule
} = require('../controllers/moduleController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .get(getModules)
  .post(protect, authorize('admin', 'teacher'), createModule);

router.route('/:id')
  .get(getModule)
  .put(protect, authorize('admin', 'teacher'), updateModule);

router.route('/:id/progress')
  .post(protect, updateModuleProgress);

module.exports = router;