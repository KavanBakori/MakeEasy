const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  date: { type: String, required: true, unique: true }, // YYYY-MM-DD
  goalsCompleted: { type: Number, default: 0 },
  goalsTotal: { type: Number, default: 0 },
  postsWritten: { type: Number, default: 0 },
  writingCount: { type: Number, default: 0 },
  manualInteractions: { type: Number, default: 0 },
  totalActions: { type: Number, default: 0 },
});

module.exports = mongoose.model('Activity', activitySchema);
