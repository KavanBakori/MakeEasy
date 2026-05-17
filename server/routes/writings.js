const express = require('express');
const router = express.Router();
const Writing = require('../models/Writing');
const Activity = require('../models/Activity');
const auth = require('../middleware/auth');
const { syncActivity, today } = require('../utils/activityTracker');

// GET /api/writings?type=story|poetry
router.get('/', auth, async (req, res) => {
  try {
    const { type } = req.query;
    let query = {};
    if (type) query.type = type;
    const writings = await Writing.find(query).sort({ createdAt: -1 });
    res.json(writings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/writings/:id
router.get('/:id', auth, async (req, res) => {
  try {
    const writing = await Writing.findById(req.params.id);
    if (!writing) return res.status(404).json({ message: 'Not found' });
    res.json(writing);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/writings
router.post('/', auth, async (req, res) => {
  try {
    const wordCount = req.body.content?.split(/\s+/).filter(Boolean).length || 0;
    const writing = new Writing({ ...req.body, wordCount });
    await writing.save();
    const date = today();
    await Activity.findOneAndUpdate(
      { date },
      { $inc: { writingCount: 1 } },
      { upsert: true, new: true }
    );
    await syncActivity(date, true);
    res.status(201).json(writing);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/writings/:id
router.put('/:id', auth, async (req, res) => {
  try {
    const wordCount = req.body.content?.split(/\s+/).filter(Boolean).length || 0;
    const writing = await Writing.findByIdAndUpdate(
      req.params.id,
      { ...req.body, wordCount, updatedAt: Date.now() },
      { new: true }
    );
    await syncActivity(today(), true);
    res.json(writing);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/writings/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    await Writing.findByIdAndDelete(req.params.id);
    await Activity.findOneAndUpdate(
      { date: today() },
      { $inc: { writingCount: -1 } },
      { upsert: true }
    );
    await syncActivity(today(), true);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
