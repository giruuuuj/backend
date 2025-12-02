// src/controllers/moduleController.js
const Module = require('../models/Module');
const Progress = require('../models/Progress');

// @desc    Get all modules
// @route   GET /api/modules
// @access  Public
const getModules = async (req, res) => {
  try {
    const { category, difficulty, search, page = 1, limit = 10 } = req.query;
    
    const query = { isActive: true };
    
    if (category) query.category = category;
    if (difficulty) query.difficulty = difficulty;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const modules = await Module.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Module.countDocuments(query);

    // Get user progress if logged in
    let userProgress = [];
    if (req.user) {
      userProgress = await Progress.find({
        user: req.user.id,
        module: { $in: modules.map(m => m._id) }
      });
    }

    const modulesWithProgress = modules.map(module => {
      const progress = userProgress.find(p => p.module.toString() === module._id.toString());
      return {
        ...module.toObject(),
        progress: progress ? {
          status: progress.status,
          percentage: progress.progress,
          currentLesson: progress.currentLesson
        } : null
      };
    });

    res.json({
      success: true,
      count: modules.length,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      data: modulesWithProgress
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single module
// @route   GET /api/modules/:id
// @access  Public
const getModule = async (req, res) => {
  try {
    const module = await Module.findById(req.params.id);
    
    if (!module) {
      return res.status(404).json({
        success: false,
        message: 'Module not found'
      });
    }

    // Get user progress if logged in
    let userProgress = null;
    if (req.user) {
      userProgress = await Progress.findOne({
        user: req.user.id,
        module: module._id
      });
    }

    // Increment view count
    module.metadata.views += 1;
    await module.save();

    res.json({
      success: true,
      data: {
        ...module.toObject(),
        userProgress: userProgress ? {
          status: userProgress.status,
          progress: userProgress.progress,
          currentLesson: userProgress.currentLesson,
          lessonsCompleted: userProgress.lessonsCompleted,
          quizScores: userProgress.quizScores
        } : null
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Start/update module progress
// @route   POST /api/modules/:id/progress
// @access  Private
const updateModuleProgress = async (req, res) => {
  try {
    const { lessonId, status, score, timeSpent } = req.body;
    const moduleId = req.params.id;

    let progress = await Progress.findOne({
      user: req.user.id,
      module: moduleId
    });

    const module = await Module.findById(moduleId);
    if (!module) {
      return res.status(404).json({
        success: false,
        message: 'Module not found'
      });
    }

    if (!progress) {
      // Start new progress
      progress = await Progress.create({
        user: req.user.id,
        module: moduleId,
        status: 'in_progress',
        startedAt: new Date(),
        institution: req.user.institutionId
      });
    }

    // Update lesson completion
    if (lessonId) {
      const lessonIndex = progress.lessonsCompleted.findIndex(
        l => l.lessonId.toString() === lessonId
      );

      if (lessonIndex === -1) {
        progress.lessonsCompleted.push({
          lessonId,
          completedAt: new Date(),
          score: score || 0,
          timeSpent: timeSpent || 0
        });
      }
    }

    // Update quiz score
    if (score !== undefined && lessonId) {
      progress.quizScores.push({
        attempt: progress.quizScores.length + 1,
        score,
        completedAt: new Date()
      });
    }

    // Update total time spent
    if (timeSpent) {
      progress.totalTimeSpent += timeSpent;
    }

    // Calculate overall progress
    const totalLessons = module.lessons.length;
    const completedLessons = progress.lessonsCompleted.length;
    progress.progress = Math.round((completedLessons / totalLessons) * 100);

    // Update status
    if (progress.progress >= 100) {
      progress.status = 'completed';
      progress.completedAt = new Date();
    } else if (progress.progress > 0) {
      progress.status = 'in_progress';
    }

    progress.lastAccessed = new Date();
    await progress.save();

    // Update module metadata
    if (progress.status === 'completed') {
      module.metadata.completions += 1;
      await module.save();
    }

    res.json({
      success: true,
      message: 'Progress updated successfully',
      data: progress
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create module (admin only)
// @route   POST /api/modules
// @access  Private/Admin
const createModule = async (req, res) => {
  try {
    const module = await Module.create(req.body);
    
    res.status(201).json({
      success: true,
      message: 'Module created successfully',
      data: module
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update module (admin only)
// @route   PUT /api/modules/:id
// @access  Private/Admin
const updateModule = async (req, res) => {
  try {
    const module = await Module.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!module) {
      return res.status(404).json({
        success: false,
        message: 'Module not found'
      });
    }

    res.json({
      success: true,
      message: 'Module updated successfully',
      data: module
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  getModules,
  getModule,
  updateModuleProgress,
  createModule,
  updateModule
};