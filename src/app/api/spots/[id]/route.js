import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Spot from '@/models/Spot';

export async function GET(request, { params }) {
  try {
    await connectDB();
    
    const { id } = await params;
    const spot = await Spot.findById(id);
    
    if (!spot) {
      return NextResponse.json(
        { error: 'Spot not found' },
        { status: 404 }
      );
    }
    
    // Increment visit count
    await spot.incrementVisits();
    
    return NextResponse.json(spot);
  } catch (error) {
    console.error('Error fetching spot:', error);
    return NextResponse.json(
      { error: 'Failed to fetch spot' },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  try {
    await connectDB();
    
    const { id } = await params;
    const body = await request.json();
    const spot = await Spot.findById(id);
    
    if (!spot) {
      return NextResponse.json(
        { error: 'Spot not found' },
        { status: 404 }
      );
    }
    
    // Update allowed fields
    const allowedFields = [
      'name', 'address', 'phone', 'whatsappNumber', 
      'deliveryAvailable', 'description', 'menu', 'images'
    ];
    
    allowedFields.forEach(field => {
      if (body[field] !== undefined) {
        spot[field] = body[field];
      }
    });
    
    // Update location if provided
    if (body.location) {
      spot.location = {
        lat: parseFloat(body.location.lat),
        lng: parseFloat(body.location.lng)
      };
    }
    
    await spot.save();
    
    return NextResponse.json(spot);
  } catch (error) {
    console.error('Error updating spot:', error);
    return NextResponse.json(
      { error: 'Failed to update spot' },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    await connectDB();
    
    const { id } = await params;
    const spot = await Spot.findById(id);
    
    if (!spot) {
      return NextResponse.json(
        { error: 'Spot not found' },
        { status: 404 }
      );
    }
    
    // Soft delete - mark as inactive
    spot.isActive = false;
    await spot.save();
    
    return NextResponse.json({ message: 'Spot deleted successfully' });
  } catch (error) {
    console.error('Error deleting spot:', error);
    return NextResponse.json(
      { error: 'Failed to delete spot' },
      { status: 500 }
    );
  }
}