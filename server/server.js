require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// Get client URL from env or use default localhost
const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
app.use(cors({ origin: clientUrl, credentials: true }));
app.use(express.json({ limit: '10mb' }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/goals', require('./routes/goals'));
app.use('/api/posts', require('./routes/posts'));
app.use('/api/ltgoals', require('./routes/ltgoals'));
app.use('/api/writings', require('./routes/writings'));
app.use('/api/activity', require('./routes/activity'));
app.use('/api/components', require('./routes/components'));

app.get('/api/health', (req, res) => res.json({ status: 'OK' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected');
  })
  .catch((err) => {
    console.error('❌ MongoDB error:', err);
    console.log('⚠️ Server is running, but MongoDB connection failed. Database operations might fail. Check your internet connection or MongoDB Atlas whitelisting.');
  });

