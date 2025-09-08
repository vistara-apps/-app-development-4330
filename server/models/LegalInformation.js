import mongoose from 'mongoose';

const legalInformationSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  title: {
    type: String,
    required: true,
    maxlength: 200
  },
  summary: {
    type: String,
    required: true,
    maxlength: 500
  },
  detailedInfo: {
    type: String,
    required: true
  },
  actionableSteps: [{
    step: String,
    description: String,
    priority: {
      type: String,
      enum: ['high', 'medium', 'low'],
      default: 'medium'
    }
  }],
  jurisdiction: {
    type: String,
    required: true,
    index: true
  },
  sourceLink: {
    type: String,
    validate: {
      validator: function(v) {
        return /^https?:\/\/.+/.test(v);
      },
      message: 'Source link must be a valid URL'
    }
  },
  tags: [{
    type: String,
    lowercase: true,
    trim: true
  }],
  category: {
    type: String,
    enum: [
      'housing', 'employment', 'consumer', 'family', 
      'criminal', 'immigration', 'business', 'personal-injury',
      'bankruptcy', 'estate-planning', 'other'
    ],
    required: true,
    index: true
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner'
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  },
  viewCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Compound indexes for efficient searching
legalInformationSchema.index({ jurisdiction: 1, category: 1, tags: 1 });
legalInformationSchema.index({ tags: 1, isActive: 1 });

// Method to increment view count
legalInformationSchema.methods.incrementViews = function() {
  this.viewCount += 1;
  return this.save();
};

export default mongoose.model('LegalInformation', legalInformationSchema);
