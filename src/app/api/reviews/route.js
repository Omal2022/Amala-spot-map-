import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Review from '@/models/Review';
import Spot from '@/models/Spot';

export async function GET(request) {
  try {
    await connectDB();
    
    const { searchParams } = new URL(request.url);
    const spotId = searchParams.get('spotId');
    const limit = searchParams.get('limit') || 10;
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    
    if (!spotId) {
      return NextResponse.json(
        { error: 'Spot ID is required' },
        { status: 400 }
      );
    }
    
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;
    
    const reviews = await Review.find({ spot: spotId, isActive: true })
      .sort(sortOptions)
      .limit(parseInt(limit))
      .lean();
    
    return NextResponse.json(reviews);
  } catch (error) {
    console.error('Error fetching reviews:', error);
    return NextResponse.json(
      { error: 'Failed to fetch reviews' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    await connectDB();
    
    const body = await request.json();
    const {
      spotId,
      userName,
      rating,
      comment,
      image
    } = body;
    
    // Validate required fields
    if (!spotId || !userName || !rating || !comment) {
      return NextResponse.json(
        { error: 'Spot ID, user name, rating, and comment are required' },
        { status: 400 }
      );
    }
    
    // Check if spot exists
    const spot = await Spot.findById(spotId);
    if (!spot) {
      return NextResponse.json(
        { error: 'Spot not found' },
        { status: 404 }
      );
    }
    
    // Create new review
    const review = new Review({
      spot: spotId,
      userName,
      rating: parseInt(rating),
      comment,
      image
    });
    
    await review.save();
    
    // Update spot's average rating
    await spot.updateRating();
    
    return NextResponse.json(review, { status: 201 });
  } catch (error) {
    console.error('Error creating review:', error);
    return NextResponse.json(
      { error: 'Failed to create review' },
      { status: 500 }
    );
  }
}