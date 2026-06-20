const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const env = require('../../config/env');

const refreshTokenSchema = new mongoose.Schema({
  tokenHash: { type: String, required: true },
  sessionId: { type: String, required: true },
  userAgent: String,
  ip: String,
  expiresAt: Date,
  createdAt: { type: Date, default: Date.now },
}, { _id: false });

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  phone: { type: String, required: true, unique: true, trim: true },
  password: { type: String, required: true, minlength: 8, select: false },
  role: { type: String, enum: ['student', 'owner', 'admin', 'super_admin'], default: 'student', index: true },
  avatar: { url: String, publicId: String, storage: String },
  gender: { type: String, enum: ['male', 'female', 'other', 'prefer_not_to_say'] },
  university: String,
  faculty: String,
  isVerified: { type: Boolean, default: false, index: true },
  isBlocked: { type: Boolean, default: false, index: true },
  preferredLanguage: { type: String, enum: ['en', 'ar'], default: 'en' },
  refreshTokens: [refreshTokenSchema],
  lastLogin: Date,
}, { timestamps: true });

userSchema.index({ role: 1, isBlocked: 1, isVerified: 1 });

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, env.bcryptSaltRounds);
  return next();
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model('User', userSchema);
