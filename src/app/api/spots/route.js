import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Spot from '@/models/Spot';

export async function GET(request) {
  try {
    await connectDB();
    
    const { searchParams } = new URL(request.url);
    const lat = searchParams.get('lat');
    const lng = searchParams.get('lng');
    const radius = searchParams.get('radius') || 10000; // 10km default
    const delivery = searchParams.get('delivery');
    const minRating = searchParams.get('minRating');
    const limit = searchParams.get('limit') || 50;
    
    let query = { isActive: true };
    
    // Location-based filtering
    if (lat && lng) {
      query.location = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: parseInt(radius)
        }
      };
    }
    
    // Delivery filter
    if (delivery === 'true') {
      query.deliveryAvailable = true;
    }
    
    // Rating filter
    if (minRating) {
      query.averageRating = { $gte: parseFloat(minRating) };
    }
    
    let spots;
    
    if (lat && lng) {
      // If location is provided, use geospatial query with distance calculation
      spots = await Spot.aggregate([
        {
          $geoNear: {
            near: {
              type: 'Point',
              coordinates: [parseFloat(lng), parseFloat(lat)]
            },
            distanceField: 'distance',
            maxDistance: parseInt(radius),
            spherical: true,
            query: { isActive: true }
          }
        },
        {
          $match: query
        },
        {
          $sort: { distance: 1, averageRating: -1, visitCount: -1 }
        },
        {
          $limit: parseInt(limit)
        }
      ]);
    } else {
      // Regular query without location
      spots = await Spot.find(query)
        .sort({ averageRating: -1, visitCount: -1 })
        .limit(parseInt(limit))
        .lean();
    }
    
    return NextResponse.json(spots);
  } catch (error) {
    console.error('Error fetching spots:', error);
    return NextResponse.json(
      { error: 'Failed to fetch spots' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    await connectDB();
    
    const body = await request.json();
    const {
      name,
      address,
      phone,
      whatsappNumber,
      deliveryAvailable,
      description,
      menu,
      location
    } = body;
    
    // Validate required fields
    if (!name || !address || !location || !location.lat || !location.lng) {
      return NextResponse.json(
        { error: 'Name, address, and location are required' },
        { status: 400 }
      );
    }
    
    // Create new spot
    const spot = new Spot({
      name,
      address,
      phone,
      whatsappNumber,
      deliveryAvailable: deliveryAvailable || false,
      description,
      menu,
      location: {
        lat: parseFloat(location.lat),
        lng: parseFloat(location.lng)
      }
    });
    
    await spot.save();
    
    return NextResponse.json(spot, { status: 201 });
  } catch (error) {
    console.error('Error creating spot:', error);
    return NextResponse.json(
      { error: 'Failed to create spot' },
      { status: 500 }
    );
  }
}