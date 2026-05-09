const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  tripId: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip', required: true },
  driverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  patientCondition: { type: String, required: true },
  criticality: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    required: true,
  },
  emergencyNotes: String,
  observations: String,
  submittedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Report', reportSchema);

