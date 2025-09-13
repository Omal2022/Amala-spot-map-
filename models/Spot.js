import mongoose from 'mongoose';

const spotSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  location: {
    lat: {
      type: Number,
      required: true
    },
    lng: {
      type: Number,
      required: true
    }
  },
  address: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    trim: true
  },
  whatsappNumber: {
    type: String,
    trim: true
  },
  deliveryAvailable: {
    type: Boolean,
    default: false
  },
  description: {
    type: String,
    trim: true
  },
  images: [{
    type: String
  }],
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  reviewCount: {
    type: Number,
    default: 0
  },
  visitCount: {
    type: Number,
    default: 0
  },
  socialMentions: {
    type: Number,
    default: 0
  },
  trendingScore: {
    type: Number,
    default: 0
  },
  lastTrendingUpdate: {
    type: Date,
    default: Date.now
  },
  menu: {
    type: String,
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for geospatial queries
spotSchema.index({ location: '2dsphere' });

// Index for trending queries
spotSchema.index({ trendingScore: -1 });

// Method to update average rating
spotSchema.methods.updateRating = async function() {
  const Review = mongoose.model('Review');
  const reviews = await Review.find({ spot: this._id });
  
  if (reviews.length === 0) {
    this.averageRating = 0;
    this.reviewCount = 0;
  } else {
    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
    this.averageRating = totalRating / reviews.length;
    this.reviewCount = reviews.length;
  }
  
  await this.save();
};

// Method to increment visit count
spotSchema.methods.incrementVisits = async function() {
  this.visitCount += 1;
  await this.save();
};

// Method to update trending score
spotSchema.methods.updateTrendingScore = async function() {
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  
  const Review = mongoose.model('Review');
  const recentReviews = await Review.find({ 
    spot: this._id, 
    createdAt: { $gte: oneWeekAgo } 
  });
  
  // Calculate trending score based on:
  // - Recent visits (40%)
  // - Recent reviews (30%)
  // - Social mentions (30%)
  const recentVisits = Math.min(this.visitCount, 100); // Cap at 100 for normalization
  const recentReviewCount = recentReviews.length;
  const socialMentions = this.socialMentions;
  
  this.trendingScore = (recentVisits * 0.4) + (recentReviewCount * 0.3) + (socialMentions * 0.3);
  this.lastTrendingUpdate = new Date();
  
  await this.save();
};

export default mongoose.models.Spot || mongoose.model('Spot', spotSchema);