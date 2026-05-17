const express = require('express');
const router = express.Router();
const LongTermGoal = require('../models/LongTermGoal');
const auth = require('../middleware/auth');
const { syncActivity, today } = require('../utils/activityTracker');

// GET /api/ltgoals
router.get('/', auth, async (req, res) => {
  try {
    const goals = await LongTermGoal.find().sort({ createdAt: -1 });
    res.json(goals);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/ltgoals
router.post('/', auth, async (req, res) => {
  try {
    const goal = new LongTermGoal(req.body);
    await goal.save();
    await syncActivity(today(), true);
    res.status(201).json(goal);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/ltgoals/:id
router.put('/:id', auth, async (req, res) => {
  try {
    const goal = await LongTermGoal.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true }
    );
    await syncActivity(today(), true);
    res.json(goal);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/ltgoals/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    await LongTermGoal.findByIdAndDelete(req.params.id);
    await syncActivity(today(), true);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
