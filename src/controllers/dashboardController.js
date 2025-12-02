// src/controllers/dashboardController.js
const User = require('../models/User');
const Module = require('../models/Module');
const Progress = require('../models/Progress');
const Drill = require('../models/Drill');
const DrillAttempt = require('../models/DrillAttempt');
const Alert = require('../models/Alert');
const Institution = require('../models/Institution');

// @desc    Get user dashboard stats
// @route   GET /api/dashboard/stats
// @access  Private
const getUserDashboardStats = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get module progress
    const moduleProgress = await Progress.find({ user: userId });
    const completedModules = moduleProgress.filter(p => p.status === 'completed').length;
    const inProgressModules = moduleProgress.filter(p => p.status === 'in_progress').length;
    const totalModules = await Module.countDocuments({ isActive: true });
    
    const averageProgress = moduleProgress.length > 0 
      ? Math.round(moduleProgress.reduce((sum, p) => sum + p.progress, 0) / moduleProgress.length)
      : 0;

    // Get drill performance
    const drillAttempts = await DrillAttempt.find({ 
      user: userId,
      status: 'completed'
    });
    const completedDrills = drillAttempts.length;
    const averageDrillScore = drillAttempts.length > 0
      ? Math.round(drillAttempts.reduce((sum, a) => sum + a.score, 0) / drillAttempts.length)
      : 0;

    // Get recent activity
    const recentProgress = await Progress.find({ user: userId })
      .populate('module', 'title category')
      .sort({ updatedAt: -1 })
      .limit(5);

    const recentDrills = await DrillAttempt.find({ user: userId })
      .populate('drill', 'title type')
      .sort({ completedAt: -1 })
      .limit(5);

    // Get alerts for user's region
    const recentAlerts = await Alert.find({
      isActive: true,
      $or: [
        { 'recipients.allUsers': true },
        { 'recipients.roles': req.user.role },
        { 'recipients.institutions': req.user.institutionId }
      ]
    })
    .sort({ issuedAt: -1 })
    .limit(5);

    // Calculate preparedness score
    const moduleWeight = 0.4;
    const drillWeight = 0.4;
    const activityWeight = 0.2;
    
    const moduleScore = (completedModules / totalModules) * 100;
    const drillScore = averageDrillScore;
    const activityScore = Math.min((recentProgress.length + recentDrills.length) * 10, 100);
    
    const preparednessScore = Math.round(
      (moduleScore * moduleWeight) + 
      (drillScore * drillWeight) + 
      (activityScore * activityWeight)
    );

    res.json({
      success: true,
      data: {
        stats: {
          preparednessScore,
          modulesCompleted: completedModules,
          modulesInProgress: inProgressModules,
          totalModules,
          averageProgress,
          drillsCompleted: completedDrills,
          averageDrillScore,
          activeAlerts: recentAlerts.length
        },
        recentActivity: {
          modules: recentProgress,
          drills: recentDrills
        },
        recentAlerts,
        progressChart: generateProgressChartData(moduleProgress),
        skillDistribution: generateSkillDistribution(moduleProgress)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get admin dashboard stats
// @route   GET /api/dashboard/admin-stats
// @access  Private/Admin
const getAdminDashboardStats = async (req, res) => {
  try {
    // User statistics
    const totalUsers = await User.countDocuments();
    const usersByRole = await User.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } }
    ]);

    // Module statistics
    const totalModules = await Module.countDocuments();
    const popularModules = await Module.find()
      .sort({ 'metadata.views': -1 })
      .limit(5);

    // Drill statistics
    const totalDrills = await Drill.countDocuments();
    const drillAttempts = await DrillAttempt.countDocuments();
    const averageDrillScore = await DrillAttempt.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, avgScore: { $avg: '$score' } } }
    ]);

    // Alert statistics
    const totalAlerts = await Alert.countDocuments();
    const activeAlerts = await Alert.countDocuments({ isActive: true });

    // Institution statistics
    const totalInstitutions = await Institution.countDocuments();

    // Recent registrations
    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .select('name email role institution createdAt');

    res.json({
      success: true,
      data: {
        overview: {
          totalUsers,
          totalModules,
          totalDrills,
          totalAlerts,
          totalInstitutions,
          drillAttempts,
          averageDrillScore: averageDrillScore[0]?.avgScore || 0
        },
        usersByRole,
        popularModules,
        recentUsers,
        activeAlerts
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Helper functions
const generateProgressChartData = (progressData) => {
  const last6Months = [];
  for (let i = 5; i >= 0; i--) {
    const date = new Date();
    date.setMonth(date.getMonth() - i);
    last6Months.push(date.toLocaleString('default', { month: 'short' }));
  }

  // This would need actual date-based aggregation
  // Simplified version for demo
  return {
    labels: last6Months,
    datasets: [
      {
        label: 'Preparedness Score',
        data: [45, 52, 58, 62, 68, 75],
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.5)'
      }
    ]
  };
};

const generateSkillDistribution = (progressData) => {
  // Group by module category
  const categories = {};
  
  progressData.forEach(p => {
    if (p.module && p.module.category) {
      if (!categories[p.module.category]) {
        categories[p.module.category] = { total: 0, completed: 0 };
      }
      categories[p.module.category].total += 1;
      if (p.status === 'completed') {
        categories[p.module.category].completed += 1;
      }
    }
  });

  return Object.entries(categories).map(([category, data]) => ({
    category,
    completed: data.completed,
    total: data.total,
    percentage: Math.round((data.completed / data.total) * 100)
  }));
};

module.exports = {
  getUserDashboardStats,
  getAdminDashboardStats
};
