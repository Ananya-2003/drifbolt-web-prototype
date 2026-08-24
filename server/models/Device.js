// server/models/Device.js
const mongoose = require('mongoose');

const deviceSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  deviceId: { type: String, required: true, unique: true }, // e.g., 'DRIFT-L'
  side: { type: String, enum: ['LEFT', 'RIGHT'], required: true },
  firmwareVersion: { type: String },
  batteryLevel: { type: Number },
  calibrationData: { type: Object } // Stores baseline static/walking calibration
}, { timestamps: true });

module.exports = mongoose.model('Device', deviceSchema);