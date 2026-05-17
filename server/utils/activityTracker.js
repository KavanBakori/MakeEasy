const Activity = require('../models/Activity');
const Goal = require('../models/Goal');
const LongTermGoal = require('../models/LongTermGoal');

const today = () => new Date().toISOString().split('T')[0];

/**
 * Syncs the activity score for a given date.
 * Formula:
 *   progress = (completedDailyTasks * 1) + (completedLongTermGoals * 3)
 * Keeps the streak alive by ensuring totalActions >= manualInteractions.
 *
 * @param {string} date - Date in YYYY-MM-DD format
 * @param {boolean} isInteraction - True if this was called due to a manual user interaction (add/edit/delete)
 */
async function syncActivity(date = today(), isInteraction = false) {
  try {
    // 1. Fetch daily goals for this date
    const dailyGoals = await Goal.find({ date });
    const dailyCompleted = dailyGoals.filter(g => g.completed).length;

    // 2. Fetch completed long-term goals on this date
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const completedLongTerm = await LongTermGoal.countDocuments({
      completed: true,
      updatedAt: { $gte: startOfDay, $lte: endOfDay }
    });

    // 3. Compute score based on completion formula: 1x for daily, 3x for long-term
    const progress = (dailyCompleted * 1) + (completedLongTerm * 3);

    // 4. Update manual interaction counter if this is an active user request
    let manualInteractions = 0;
    if (isInteraction) {
      const existingActivity = await Activity.findOne({ date });
      manualInteractions = ((existingActivity && existingActivity.manualInteractions) || 0) + 1;
    } else {
      const existingActivity = await Activity.findOne({ date });
      manualInteractions = (existingActivity && existingActivity.manualInteractions) || 0;
    }

    // If they did something today, ensure they have at least 1 action recorded
    const finalManualCount = isInteraction && manualInteractions === 0 ? 1 : manualInteractions;

    // Calculate totalActions:
    // - If progress > 0, totalActions is exactly the progress (allowing it to decrease when uncompleted)
    // - If progress is 0 but there were manual interactions today, totalActions is 1 (keeps streak alive)
    // - Otherwise, totalActions is 0
    let totalActions = 0;
    if (progress > 0) {
      totalActions = progress;
    } else if (finalManualCount > 0) {
      totalActions = 1;
    }

    await Activity.findOneAndUpdate(
      { date },
      {
        goalsCompleted: dailyCompleted,
        goalsTotal: dailyGoals.length,
        manualInteractions: finalManualCount,
        totalActions: totalActions
      },
      { upsert: true, new: true }
    );
  } catch (err) {
    console.error('Error syncing activity:', err);
  }
}

module.exports = {
  syncActivity,
  today
};
