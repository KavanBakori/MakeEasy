const express = require('express');
const router = express.Router();
const Component = require('../models/Component');
const auth = require('../middleware/auth');
const { syncActivity, today } = require('../utils/activityTracker');

// GET /api/components
router.get('/', auth, async (req, res) => {
  try {
    const components = await Component.find().sort({ createdAt: -1 });
    res.json(components);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/components/:id
router.get('/:id', auth, async (req, res) => {
  try {
    const component = await Component.findById(req.params.id);
    if (!component) return res.status(404).json({ message: 'Not found' });
    res.json(component);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/components
router.post('/', auth, async (req, res) => {
  try {
    const component = new Component(req.body);
    await component.save();
    await syncActivity(today(), true);
    res.status(201).json(component);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/components/:id
router.put('/:id', auth, async (req, res) => {
  try {
    const component = await Component.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    await syncActivity(today(), true);
    res.json(component);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/components/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    await Component.findByIdAndDelete(req.params.id);
    await syncActivity(today(), true);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
