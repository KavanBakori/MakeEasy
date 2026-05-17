const mongoose = require('mongoose');

const writingSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  type: { type: String, enum: ['story', 'poetry'], required: true },
  tags: [{ type: String }],
  wordCount: { type: Number, default: 0 },
  accentColor: { type: String, default: '#6366f1' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Writing', writingSchema);
