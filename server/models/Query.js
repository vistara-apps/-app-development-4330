import mongoose from 'mongoose';

const querySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  queryString: {
    type: String,
    required: true,
    maxlength: 1000
  },
  jurisdiction: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  },
  responseType: {
    type: String,
    enum: ['advice', 'template', 'resource'],
    default: 'advice'
  },
  cost: {
    type: Number,
    required: true,
    default: 0.01
  },
  response: {
    summary: String,
    detailedInfo: String,
    actionableSteps: [String],
    resources: [{
      title: String,
      url: String,
      type: {
        type: String,
        enum: ['law', 'form', 'contact', 'guide']
      }
    }],
    templates: [{
      type: String,
      content: String
    }]
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed'],
    default: 'pending'
  },
  tags: [String]
}, {
  timestamps: true
});

// Index for efficient querying
querySchema.index({ userId: 1, timestamp: -1 });
querySchema.index({ jurisdiction: 1, tags: 1 });

export default mongoose.model('Query', querySchema);
