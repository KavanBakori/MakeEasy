const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const Activity = require('../models/Activity');
const auth = require('../middleware/auth');
const { syncActivity, today } = require('../utils/activityTracker');

// GET /api/posts
router.get('/', auth, async (req, res) => {
  try {
    const { search, tag } = req.query;
    let query = {};
    if (search) query.title = { $regex: search, $options: 'i' };
    if (tag) query.tags = tag;
    const posts = await Post.find(query).sort({ createdAt: -1 });
    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/posts/:id
router.get('/:id', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/posts
router.post('/', auth, async (req, res) => {
  try {
    const wordCount = req.body.content?.split(/\s+/).length || 0;
    const readingTime = Math.ceil(wordCount / 200);
    const post = new Post({ ...req.body, readingTime });
    await post.save();
    const date = today();
    await Activity.findOneAndUpdate(
      { date },
      { $inc: { postsWritten: 1 } },
      { upsert: true, new: true }
    );
    await syncActivity(date, true);
    res.status(201).json(post);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/posts/:id
router.put('/:id', auth, async (req, res) => {
  try {
    const wordCount = req.body.content?.split(/\s+/).length || 0;
    const readingTime = Math.ceil(wordCount / 200);
    const post = await Post.findByIdAndUpdate(
      req.params.id,
      { ...req.body, readingTime, updatedAt: Date.now() },
      { new: true }
    );
    await syncActivity(today(), true);
    res.json(post);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/posts/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    await Post.findByIdAndDelete(req.params.id);
    await Activity.findOneAndUpdate(
      { date: today() },
      { $inc: { postsWritten: -1 } },
      { upsert: true }
    );
    await syncActivity(today(), true);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
