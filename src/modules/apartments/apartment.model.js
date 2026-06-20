const mongoose = require('mongoose');

const imageSchema = new mongoose.Schema({
  url: { type: String, required: true },
  publicId: String,
  storage: String,
}, { _id: false });

const apartmentSchema = new mongoose.Schema({
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 160 },
  slug: { type: String, index: true },
  description_ar: { type: String, required: true, trim: true },
  description_en: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 1, index: true },
  city: { type: String, required: true, trim: true, index: true },
  district: { type: String, required: true, trim: true, index: true },
  address: { type: String, required: true, trim: true },
  buildingNumber: { type: String, required: true, trim: true },
  unitNumber: { type: String, required: true, trim: true },
  latitude: Number,
  longitude: Number,
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: undefined },
  },
  apartmentType: { type: String, enum: ['studio', 'room', 'shared_room', 'apartment', 'bed'], required: true, index: true },
  beds: { type: Number, required: true, min: 0, index: true },
  rooms: { type: Number, required: true, min: 0, index: true },
  bathrooms: { type: Number, required: true, min: 0 },
  floor: { type: Number, required: true, min: 0, index: true },
  amenities: [{ type: String, trim: true }],
  images: { type: [imageSchema], validate: [(arr) => arr && arr.length > 0, 'Apartment must include at least one image'] },
  status: { type: String, enum: ['draft', 'pending_approval', 'published', 'rejected', 'removed'], default: 'pending_approval', index: true },
  availability: { type: String, enum: ['available', 'reserved', 'rented', 'unavailable'], default: 'available', index: true },
  isApproved: { type: Boolean, default: false, index: true },
  rejectionReason: String,
  averageRating: { type: Number, default: 0, min: 0, max: 5 },
  reviewCount: { type: Number, default: 0, min: 0 },
}, { timestamps: true });

apartmentSchema.index({ location: '2dsphere' });
apartmentSchema.index({ title: 'text', description_ar: 'text', description_en: 'text', city: 'text', district: 'text' });
apartmentSchema.index({ ownerId: 1, address: 1, buildingNumber: 1, floor: 1, unitNumber: 1 }, { unique: true });
apartmentSchema.index({ isApproved: 1, availability: 1, price: 1 });

apartmentSchema.pre('validate', function setLocation(next) {
  if (typeof this.longitude === 'number' && typeof this.latitude === 'number') {
    this.location = { type: 'Point', coordinates: [this.longitude, this.latitude] };
  }
  next();
});

module.exports = mongoose.model('Apartment', apartmentSchema);
