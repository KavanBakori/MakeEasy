const mongoose = require('mongoose');

const componentSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: { type: String },
  icon: { type: String, default: 'Layout' },
  accentColor: { type: String, default: '#6366f1' },
  fields: [
    {
      key: String,
      label: String,
      type: { type: String, enum: ['text', 'richtext', 'tags', 'date', 'number', 'select'] },
      required: { type: Boolean, default: false },
      options: [String], // for select type
    },
  ],
  posts: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Component', componentSchema);
