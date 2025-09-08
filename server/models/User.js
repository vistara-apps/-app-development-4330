import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  farcasterId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  walletAddress: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    index: true
  },
  jurisdiction: {
    type: String,
    required: true,
    default: 'United States'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  lastActive: {
    type: Date,
    default: Date.now
  },
  queryCount: {
    type: Number,
    default: 0
  },
  totalSpent: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Update lastActive on each query
userSchema.methods.updateActivity = function() {
  this.lastActive = new Date();
  return this.save();
};

// Increment query count
userSchema.methods.incrementQueryCount = function() {
  this.queryCount += 1;
  return this.save();
};

export default mongoose.model('User', userSchema);
