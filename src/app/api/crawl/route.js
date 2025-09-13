import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Spot from '@/models/Spot';
import ZAI from 'z-ai-web-dev-sdk';

// Simulated social media mentions - in a real app, you would use actual APIs
const mockSocialMentions = [
  {
    platform: 'twitter',
    text: 'Just had the best amala @amalaspot1! The flavor is incredible #amala #nigerianfood',
    spotName: 'amalaspot1',
    mentions: 15
  },
  {
    platform: 'instagram',
    text: 'This amala from @spot2 is everything! 🍽️ #foodie #amala #ibadan',
    spotName: 'spot2',
    mentions: 23
  },
  {
    platform: 'twitter',
    text: 'Amazing amala experience at @spot3 today! Highly recommend! #amalalover',
    spotName: 'spot3',
    mentions: 8
  }
];

export async function POST(request) {
  try {
    await connectDB();
    
    // In a real application, you would use actual social media APIs
    // For this demo, we'll simulate the crawling process
    
    const zai = await ZAI.create();
    
    // Get all active spots
    const spots = await Spot.find({ isActive: true });
    
    // Simulate social media crawling
    const crawlResults = [];
    
    for (const spot of spots) {
      // Simulate finding mentions for this spot
      const mentions = mockSocialMentions.filter(mention => 
        mention.spotName.toLowerCase().includes(spot.name.toLowerCase()) ||
        spot.name.toLowerCase().includes(mention.spotName.toLowerCase())
      );
      
      const totalMentions = mentions.reduce((sum, mention) => sum + mention.mentions, 0);
      
      if (totalMentions > 0) {
        // Update spot's social mentions count
        spot.socialMentions += totalMentions;
        await spot.save();
        
        crawlResults.push({
          spotId: spot._id,
          spotName: spot.name,
          newMentions: totalMentions,
          totalMentions: spot.socialMentions,
          sources: mentions
        });
      }
    }
    
    // Update trending scores for all spots
    for (const spot of spots) {
      await spot.updateTrendingScore();
    }
    
    return NextResponse.json({
      message: 'Social media crawl completed',
      results: crawlResults,
      totalSpotsProcessed: spots.length,
      spotsWithNewMentions: crawlResults.length
    });
    
  } catch (error) {
    console.error('Error during social media crawl:', error);
    return NextResponse.json(
      { error: 'Failed to complete social media crawl' },
      { status: 500 }
    );
  }
}

export async function GET(request) {
  try {
    await connectDB();
    
    const { searchParams } = new URL(request.url);
    const spotId = searchParams.get('spotId');
    
    if (spotId) {
      // Get social mentions for a specific spot
      const spot = await Spot.findById(spotId);
      if (!spot) {
        return NextResponse.json(
          { error: 'Spot not found' },
          { status: 404 }
        );
      }
      
      return NextResponse.json({
        spotId: spot._id,
        spotName: spot.name,
        socialMentions: spot.socialMentions,
        lastUpdated: spot.lastTrendingUpdate
      });
    } else {
      // Get all spots with their social mention counts
      const spots = await Spot.find({ isActive: true })
        .select('name socialMentions lastTrendingUpdate')
        .sort({ socialMentions: -1 })
        .lean();
      
      return NextResponse.json(spots);
    }
  } catch (error) {
    console.error('Error fetching social mentions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch social mentions' },
      { status: 500 }
    );
  }
}