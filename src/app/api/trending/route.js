import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Spot from '@/models/Spot';

export async function GET(request) {
  try {
    await connectDB();
    
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get('limit') || 10;
    const forceUpdate = searchParams.get('forceUpdate') === 'true';
    
    // If force update, recalculate trending scores for all spots
    if (forceUpdate) {
      const spots = await Spot.find({ isActive: true });
      for (const spot of spots) {
        await spot.updateTrendingScore();
      }
    }
    
    // Get trending spots
    const trendingSpots = await Spot.find({ isActive: true })
      .sort({ trendingScore: -1 })
      .limit(parseInt(limit))
      .lean();
    
    return NextResponse.json(trendingSpots);
  } catch (error) {
    console.error('Error fetching trending spots:', error);
    return NextResponse.json(
      { error: 'Failed to fetch trending spots' },
      { status: 500 }
    );
  }
}