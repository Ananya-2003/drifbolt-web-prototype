// server/routes/sessionRoutes.js
const express = require('express');
const router = express.Router();
const Session = require('../models/Session');

// Create a new session
router.post('/start', async (req, res) => {
  try {
    const { userId, startTime } = req.body;
    const newSession = new Session({ userId, startTime });
    const savedSession = await newSession.save();
    res.status(201).json(savedSession);
  } catch (error) {
    res.status(500).json({ message: 'Error starting session', error });
  }
});

// Update a session with metrics and end time
router.put('/stop/:id', async (req, res) => {
  try {
    const { endTime, activity, summaryMetrics, gaitMetrics, sensorData } = req.body;
    const updatedSession = await Session.findByIdAndUpdate(
      req.params.id,
      { endTime, activity, summaryMetrics, gaitMetrics, $push: { sensorData: { $each: sensorData } } },
      { new: true }
    );
    res.status(200).json(updatedSession);
  } catch (error) {
    res.status(500).json({ message: 'Error stopping session', error });
  }
});

// Get all sessions for a user
router.get('/history/:userId', async (req, res) => {
  try {
    const sessions = await Session.find({ userId: req.params.userId }).sort({ startTime: -1 });
    res.status(200).json(sessions);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching history', error });
  }
});

module.exports = router;