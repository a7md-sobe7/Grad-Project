const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  apartmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Apartment', required: true, index: true },
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  message: { type: String, trim: true, maxlength: 2000 },
  status: { type: String, enum: ['pending', 'accepted', 'rejected', 'cancelled', 'expired', 'completed'], default: 'pending', index: true },
  expiresAt: { type: Date, required: true, index: true },
  checkInDate: Date,
  checkOutDate: Date,
  cancellationReason: String,
  ownerResponseNote: String,
  respondedAt: Date,
  completedAt: Date,
}, { timestamps: true });

bookingSchema.index(
  { studentId: 1, apartmentId: 1, status: 1 },
  { unique: true, partialFilterExpression: { status: { $in: ['pending', 'accepted'] } } }
);
bookingSchema.index({ ownerId: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model('Booking', bookingSchema);
