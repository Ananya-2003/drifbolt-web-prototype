// server/models/Session.js
const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  startTime: { type: Date, required: true },
  endTime: { type: Date },
  activity: { type: String, enum: ['Standing', 'Walking', 'Running', 'Unknown'], default: 'Unknown' },
  summaryMetrics: {
    totalSteps: { type: Number, default: 0 },
    cadence: { type: Number, default: 0 }, // steps per minute
    distanceEstimate: { type: Number, default: 0 }
  },
  gaitMetrics: {
    symmetry: { type: Number, default: 100 }, // Percentage or ratio
    stanceTime: { type: Number },
    swingTime: { type: Number }
  },
  // Storing sensor and gesture arrays directly in the session for the prototype
  sensorData: [{
    timestamp: { type: Number },
    deviceSide: { type: String, enum: ['LEFT', 'RIGHT'] },
    accel: { x: Number, y: Number, z: Number },
    gyro: { x: Number, y: Number, z: Number }
  }],
  gestureEvents: [{
    timestamp: { type: Number },
    deviceSide: { type: String, enum: ['LEFT', 'RIGHT'] },
    gestureType: { type: String, enum: ['DOUBLE_TAP', 'TRIPLE_TAP'] }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Session', sessionSchema);