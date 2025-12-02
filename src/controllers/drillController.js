// src/controllers/drillController.js
const Drill = require('../models/Drill');
const DrillAttempt = require('../models/DrillAttempt');

// @desc    Get all drills
// @route   GET /api/drills
// @access  Public
const getDrills = async (req, res) => {
  try {
    const { type, difficulty, isVirtual, page = 1, limit = 10 } = req.query;
    
    const query = { isActive: true };
    
    if (type) query.type = type;
    if (difficulty) query.difficulty = difficulty;
    if (isVirtual !== undefined) query.isVirtual = isVirtual === 'true';

    const drills = await Drill.find(query)
      .populate('institution', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Drill.countDocuments(query);

    // Get user attempts if logged in
    let userAttempts = [];
    if (req.user) {
      userAttempts = await DrillAttempt.find({
        user: req.user.id,
        drill: { $in: drills.map(d => d._id) }
      });
    }

    const drillsWithAttempts = drills.map(drill => {
      const attempts = userAttempts.filter(a => a.drill.toString() === drill._id.toString());
      return {
        ...drill.toObject(),
        userAttempts: attempts,
        bestScore: attempts.length > 0 ? Math.max(...attempts.map(a => a.score)) : null,
        lastAttempt: attempts.length > 0 ? attempts[attempts.length - 1] : null
      };
    });

    res.json({
      success: true,
      count: drills.length,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      data: drillsWithAttempts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single drill
// @route   GET /api/drills/:id
// @access  Public
const getDrill = async (req, res) => {
  try {
    const drill = await Drill.findById(req.params.id)
      .populate('institution', 'name')
      .populate('createdBy', 'name email');

    if (!drill) {
      return res.status(404).json({
        success: false,
        message: 'Drill not found'
      });
    }

    // Get user attempts if logged in
    let userAttempts = [];
    if (req.user) {
      userAttempts = await DrillAttempt.find({
        user: req.user.id,
        drill: drill._id
      }).sort({ completedAt: -1 });
    }

    // Increment attempt count
    drill.metadata.attempts += 1;
    await drill.save();

    res.json({
      success: true,
      data: {
        ...drill.toObject(),
        userAttempts
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Start drill attempt
// @route   POST /api/drills/:id/start
// @access  Private
const startDrillAttempt = async (req, res) => {
  try {
    const drill = await Drill.findById(req.params.id);
    
    if (!drill) {
      return res.status(404).json({
        success: false,
        message: 'Drill not found'
      });
    }

    const attempt = await DrillAttempt.create({
      user: req.user.id,
      drill: drill._id,
      institution: req.user.institutionId,
      status: 'in_progress',
      startedAt: new Date(),
      deviceInfo: {
        platform: req.headers['user-agent'],
        isMobile: /Mobile|Android/i.test(req.headers['user-agent'])
      }
    });

    res.status(201).json({
      success: true,
      message: 'Drill attempt started',
      data: attempt
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update drill attempt
// @route   PUT /api/drills/:id/attempt/:attemptId
// @access  Private
const updateDrillAttempt = async (req, res) => {
  try {
    const { score, stepsCompleted, timeTaken, status } = req.body;

    const attempt = await DrillAttempt.findOne({
      _id: req.params.attemptId,
      user: req.user.id,
      drill: req.params.id
    });

    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: 'Attempt not found'
      });
    }

    if (score !== undefined) attempt.score = score;
    if (timeTaken !== undefined) attempt.timeTaken = timeTaken;
    if (status) attempt.status = status;
    if (stepsCompleted) attempt.stepsCompleted = stepsCompleted;

    if (status === 'completed') {
      attempt.completedAt = new Date();
      
      // Calculate feedback based on performance
      if (attempt.score >= 90) {
        attempt.feedback = {
          systemFeedback: 'Excellent performance! You demonstrated thorough understanding of safety procedures.',
          areasOfImprovement: []
        };
      } else if (attempt.score >= 70) {
        attempt.feedback = {
          systemFeedback: 'Good job! You understand the basics but could improve response time.',
          areasOfImprovement: ['Response time', 'Attention to detail']
        };
      } else {
        attempt.feedback = {
          systemFeedback: 'Needs improvement. Please review the safety guidelines and try again.',
          areasOfImprovement: ['Following procedures', 'Emergency response']
        };
      }

      // Update drill metadata
      const drill = await Drill.findById(req.params.id);
      const allAttempts = await DrillAttempt.find({ drill: drill._id, status: 'completed' });
      
      drill.metadata.averageScore = Math.round(
        allAttempts.reduce((sum, a) => sum + a.score, 0) / allAttempts.length
      );
      drill.metadata.averageTime = Math.round(
        allAttempts.reduce((sum, a) => sum + a.timeTaken, 0) / allAttempts.length
      );
      await drill.save();
    }

    await attempt.save();

    res.json({
      success: true,
      message: 'Drill attempt updated',
      data: attempt
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create drill (admin/teacher)
// @route   POST /api/drills
// @access  Private/Admin/Teacher
const createDrill = async (req, res) => {
  try {
    const drill = await Drill.create({
      ...req.body,
      createdBy: req.user.id,
      institution: req.user.institutionId
    });
    
    res.status(201).json({
      success: true,
      message: 'Drill created successfully',
      data: drill
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  getDrills,
  getDrill,
  startDrillAttempt,
  updateDrillAttempt,
  createDrill
};