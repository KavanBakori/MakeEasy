const express = require('express');
const router = express.Router();
const Activity = require('../models/Activity');
const LongTermGoal = require('../models/LongTermGoal');
const auth = require('../middleware/auth');

const calculateStreak = (activities) => {
  if (activities.length === 0) return 0;
  
  const todayStr = new Date().toISOString().split('T')[0];
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  const mostRecentDateStr = activities[0].date;
  if (mostRecentDateStr !== todayStr && mostRecentDateStr !== yesterdayStr) {
    return 0;
  }

  let streak = 0;
  let checkDate = new Date(mostRecentDateStr);

  for (const act of activities) {
    const actDate = new Date(act.date);
    const diffTime = Math.abs(checkDate - actDate);
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays <= 1) {
      streak++;
      checkDate = actDate;
    } else {
      break;
    }
  }
  return streak;
};

// GET /api/activity?days=30
router.get('/', auth, async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 90;
    const since = new Date();
    since.setDate(since.getDate() - days);
    const sinceStr = since.toISOString().split('T')[0];
    const activities = await Activity.find({ date: { $gte: sinceStr } }).sort({ date: 1 });
    res.json(activities);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/activity/streak
router.get('/streak', auth, async (req, res) => {
  try {
    const activities = await Activity.find({ totalActions: { $gt: 0 } }).sort({ date: -1 });
    const streak = calculateStreak(activities);
    res.json({ streak });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/activity/stats
router.get('/stats', auth, async (req, res) => {
  try {
    const todayStr = new Date().toISOString().split('T')[0];
    const Goal = require('../models/Goal');
    
    // Today's goals
    const todayGoals = await Goal.find({ date: todayStr });
    const completedToday = todayGoals.filter(g => g.completed).length;
    
    // Streak
    const activities = await Activity.find({ totalActions: { $gt: 0 } }).sort({ date: -1 });
    const streak = calculateStreak(activities);

    // Graph Data (Last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const recentActivity = await Activity.find({ 
      date: { $gte: thirtyDaysAgo.toISOString().split('T')[0] } 
    }).sort({ date: 1 });

    const activityData = await Promise.all(recentActivity.map(async (a) => {
      const startOfDay = new Date(a.date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(a.date);
      endOfDay.setHours(23, 59, 59, 999);

      const completedLongTerm = await LongTermGoal.countDocuments({
        completed: true,
        updatedAt: { $gte: startOfDay, $lte: endOfDay }
      });

      const baseRate = a.goalsTotal > 0 ? Math.round((a.goalsCompleted / a.goalsTotal) * 100) : 0;
      let rate = baseRate;
      if (completedLongTerm > 0) {
        // If a long-term goal was completed, guarantee at least a 200% spike
        // to show the major achievement even if no daily tasks were completed.
        rate = a.goalsTotal > 0 ? Math.max(200, baseRate * 2) : 200;
      }

      return {
        name: new Date(a.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        value: rate
      };
    }));

    res.json({
      streak,
      completedToday,
      totalGoals: todayGoals.length,
      activityData
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
