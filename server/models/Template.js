import mongoose from 'mongoose';

const templateSchema = new mongoose.Schema({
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
  content: {
    type: String,
    required: true
  },
  usageContext: {
    type: String,
    required: true,
    maxlength: 500
  },
  jurisdiction: {
    type: String,
    required: true,
    index: true
  },
  category: {
    type: String,
    enum: [
      'demand-letter', 'complaint', 'notice', 'contract',
      'lease-agreement', 'employment', 'business-formation',
      'estate-planning', 'consumer-protection', 'other'
    ],
    required: true,
    index: true
  },
  requiredFields: [{
    fieldName: {
      type: String,
      required: true
    },
    fieldType: {
      type: String,
      enum: ['text', 'date', 'number', 'email', 'address'],
      default: 'text'
    },
    description: String,
    required: {
      type: Boolean,
      default: true
    },
    placeholder: String
  }],
  tags: [{
    type: String,
    lowercase: true,
    trim: true
  }],
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner'
  },
  cost: {
    type: Number,
    default: 0.01
  },
  isPremium: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  usageCount: {
    type: Number,
    default: 0
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  disclaimer: {
    type: String,
    default: 'This template is for informational purposes only and does not constitute legal advice. Consult with a qualified attorney before using this document.'
  }
}, {
  timestamps: true
});

// Compound indexes for efficient searching
templateSchema.index({ jurisdiction: 1, category: 1, isActive: 1 });
templateSchema.index({ tags: 1, isPremium: 1 });

// Method to increment usage count
templateSchema.methods.incrementUsage = function() {
  this.usageCount += 1;
  return this.save();
};

// Method to generate template with user data
templateSchema.methods.generateWithData = function(userData) {
  let generatedContent = this.content;
  
  // Replace placeholders with user data
  this.requiredFields.forEach(field => {
    const placeholder = `{{${field.fieldName}}}`;
    const value = userData[field.fieldName] || `[${field.fieldName.toUpperCase()}]`;
    generatedContent = generatedContent.replace(new RegExp(placeholder, 'g'), value);
  });
  
  return generatedContent;
};

export default mongoose.model('Template', templateSchema);
