const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name:            { type: String, required: true, trim: true },
    email:           { type: String, required: true, unique: true, lowercase: true },
    password:        { type: String, required: true, minlength: 4 },
    role:            { type: String, enum: ['admin', 'trainer', 'member'], default: 'member' },

    // Member fields
    rollNo:          { type: String },
    dept:            { type: String },
    year:            { type: String },
    phone:           { type: String },          // NEW — from Excel
    plan:            { type: String, enum: ['Basic', 'Standard', 'Premium'], default: 'Basic' },
    isActive:        { type: Boolean, default: true },

    // NEW — false means still using default USN password
    passwordChanged: { type: Boolean, default: false },

    // Trainer fields
    specialty:       { type: String },
    available:       { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Hash password on save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Compare password
userSchema.methods.matchPassword = async function (entered) {
  return await bcrypt.compare(entered, this.password);
};

// Never send password in response
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
