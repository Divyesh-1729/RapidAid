const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  driverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', default: null },
  cfrIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  status: {
    type: String,
    enum: [
      'pending',
      'driver_assigned',
      'driver_arrived',
      'in_transit',
      'arrived_hospital',
      'completed',
      'cancelled',
    ],
    default: 'pending',
  },
  pickupLocation: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true },
  },
  destination: {
    hospitalName: { type: String, default: null },
    coordinates: { type: [Number], default: null },
  },
  emergencyType: { type: String, default: 'General Emergency' },
  eta: { type: Number, default: null },
  route: { type: Object, default: null },
  timestamps: {
    requested: { type: Date, default: Date.now },
    driverAssigned: Date,
    driverArrived: Date,
    inTransit: Date,
    arrivedHospital: Date,
    completed: Date,
  },
});

tripSchema.index({ pickupLocation: '2dsphere' });

module.exports = mongoose.model('Trip', tripSchema);

