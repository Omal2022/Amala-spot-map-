# Amala Map App - Setup Guide

## Overview
The Amala Map App is a full-stack Next.js application that helps users discover and explore Amala spots with ratings, reviews, and real-time trending information.

## Prerequisites
- Node.js (v18 or higher)
- MongoDB account and connection string
- Google Maps API key

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Configuration
Create a `.env.local` file in the root directory with the following:

```env
# Google Maps API Key
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here

# MongoDB URI
MONGODB_URI=mongodb+srv://Kesandu:Kesandu123@cluster0.grh2b39.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
```

### 3. Get Google Maps API Key
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the following APIs:
   - Maps JavaScript API
   - Places API
4. Create an API key
5. Restrict the API key to your domain for security
6. Replace `your_google_maps_api_key_here` with your actual API key

### 4. Seed the Database (Optional)
To add sample data for testing:

```bash
npm run seed
```

This will add 5 sample Amala spots with reviews to your database.

### 5. Run the Development Server
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Features

### Main Features
1. **Interactive Map**: Google Maps integration showing Amala spots as clickable markers
2. **Spot Discovery**: Browse and filter Amala spots by various criteria
3. **Ratings & Reviews**: Users can rate spots and leave reviews
4. **Trending Algorithm**: Shows trending spots based on visits, reviews, and social mentions
5. **Vendor Registration**: Amala spot owners can register their businesses
6. **WhatsApp Integration**: Direct contact with vendors via WhatsApp
7. **Delivery Filter**: Filter spots that offer delivery services

### API Endpoints
- `GET /api/spots` - Get all spots with optional filters
- `POST /api/spots` - Create a new spot
- `GET /api/spots/[id]` - Get a specific spot
- `PUT /api/spots/[id]` - Update a spot
- `DELETE /api/spots/[id]` - Delete a spot
- `GET /api/reviews?spotId=[id]` - Get reviews for a spot
- `POST /api/reviews` - Create a new review
- `GET /api/trending` - Get trending spots
- `POST /api/crawl` - Simulate social media crawling

### Database Models

#### Spot Model
- name: String (required)
- address: String (required)
- location: { lat: Number, lng: Number } (required)
- phone: String
- whatsappNumber: String
- deliveryAvailable: Boolean
- description: String
- menu: String
- images: [String]
- averageRating: Number
- reviewCount: Number
- visitCount: Number
- socialMentions: Number
- trendingScore: Number

#### Review Model
- spot: ObjectId (required)
- userName: String (required)
- rating: Number (1-5, required)
- comment: String (required)
- image: String
- sentimentScore: Number
- helpfulCount: Number

## Usage

### For Users
1. Browse the map to see Amala spots in your area
2. Use filters to find spots that match your preferences
3. Click on markers to see spot details
4. Click "View Details & Reviews" to see full information and reviews
5. Leave ratings and reviews for spots you've visited
6. Use WhatsApp buttons to contact vendors directly

### For Vendors
1. Click "Register Spot" to add your Amala spot
2. Fill in your business details, location, and contact information
3. Add menu items and description
4. Your spot will appear on the map for users to discover

## Troubleshooting

### Google Maps Not Loading
1. Check that your Google Maps API key is correctly set in `.env.local`
2. Ensure you've enabled the required APIs (Maps JavaScript API, Places API)
3. Verify your API key has the correct restrictions
4. Check your internet connection

### Database Connection Issues
1. Verify your MongoDB connection string is correct
2. Ensure your MongoDB cluster is accessible
3. Check your network connection

### Build Errors
1. Run `npm install` to ensure all dependencies are installed
2. Run `npm run lint` to check for code issues
3. Clear the Next.js cache: `rm -rf .next`

## Development
- The app uses Next.js 15 with App Router
- MongoDB with Mongoose for data persistence
- Tailwind CSS for styling
- shadcn/ui components for UI elements
- Google Maps JavaScript API for mapping functionality

## Contributing
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License
This project is licensed under the MIT License.