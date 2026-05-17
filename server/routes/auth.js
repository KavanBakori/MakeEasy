const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');

// POST /api/auth/unlock
router.post('/unlock', (req, res) => {
  const { code } = req.body;
  
  if (
    code && 
    process.env.ACCESS_CODE && 
    code.toLowerCase() === process.env.ACCESS_CODE.toLowerCase()
  ) {
    const token = jwt.sign({ access: true }, process.env.JWT_SECRET, { expiresIn: '30d' });
    return res.json({ success: true, token });
  }
  res.status(401).json({ success: false, message: 'Invalid access code' });
});

module.exports = router;
