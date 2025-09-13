import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  spot: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Spot',
    required: true
  },
  userName: {
    type: String,
    required: true,
    trim: true
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  comment: {
    type: String,
    required: true,
    trim: true
  },
  image: {
    type: String,
    trim: true
  },
  sentimentScore: {
    type: Number,
    default: 0
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  helpfulCount: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for spot queries
reviewSchema.index({ spot: 1, createdAt: -1 });

// Index for sentiment analysis
reviewSchema.index({ sentimentScore: -1 });

// Pre-save hook for sentiment analysis
reviewSchema.pre('save', function(next) {
  if (this.isModified('comment')) {
    this.sentimentScore = this.calculateSentiment(this.comment);
  }
  next();
});

// Method to calculate sentiment score
reviewSchema.methods.calculateSentiment = function(text) {
  const positiveWords = [
    'good', 'great', 'excellent', 'amazing', 'awesome', 'fantastic', 'wonderful',
    'delicious', 'tasty', 'fresh', 'hot', 'perfect', 'love', 'like', 'best',
    'recommend', 'friendly', 'quick', 'fast', 'clean', 'nice', 'sweet',
    'yummy', 'flavorful', 'satisfying', 'quality', 'authentic', 'traditional'
  ];
  
  const negativeWords = [
    'bad', 'terrible', 'awful', 'horrible', 'disgusting', 'cold', 'stale',
    'slow', 'rude', 'dirty', 'expensive', 'overpriced', 'bland', 'tasteless',
    'worst', 'hate', 'dislike', 'disappointing', 'poor', 'mediocre', 'wait',
    'crowded', 'noisy', 'unfriendly', 'unprofessional'
  ];
  
  const words = text.toLowerCase().split(/\s+/);
  let positiveCount = 0;
  let negativeCount = 0;
  
  words.forEach(word => {
    if (positiveWords.includes(word)) positiveCount++;
    if (negativeWords.includes(word)) negativeCount++;
  });
  
  // Calculate sentiment score between -1 and 1
  const totalSentimentWords = positiveCount + negativeCount;
  if (totalSentimentWords === 0) return 0;
  
  return (positiveCount - negativeCount) / totalSentimentWords;
};

// Method to increment helpful count
reviewSchema.methods.markHelpful = async function() {
  this.helpfulCount += 1;
  await this.save();
};

export default mongoose.models.Review || mongoose.model('Review', reviewSchema);