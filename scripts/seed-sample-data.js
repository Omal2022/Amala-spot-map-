import connectDB from '../src/lib/mongodb.js';
import Spot from '../src/models/Spot.js';
import Review from '../src/models/Review.js';

const sampleSpots = [
  {
    name: "Iya Amala Special",
    address: "Bodija Market, Ibadan, Oyo State, Nigeria",
    phone: "+2348012345678",
    whatsappNumber: "+2348012345678",
    deliveryAvailable: true,
    description: "Authentic Ibadan-style Amala with delicious ewedu and gbegiri soup. Family recipe passed down for generations.",
    menu: "Amala (₦500)\nEwedu Soup (₦300)\nGbegiri Soup (₦300)\nAssorted Meat (₦1000)\nFish (₦800)\nPomo (₦500)",
    location: {
      lat: 7.3964,
      lng: 3.9177
    },
    images: [
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop",
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=300&fit=crop"
    ]
  },
  {
    name: "Mama Tunde Amala Spot",
    address: "Dugbe, Ibadan, Oyo State, Nigeria",
    phone: "+2348023456789",
    whatsappNumber: "+2348023456789",
    deliveryAvailable: false,
    description: "Traditional Amala served with hot abula soup. Best in town with over 20 years of experience.",
    menu: "Amala (₦400)\nAbula (₦600)\nEfo Riro (₦500)\nChicken (₦1200)\nBeef (₦1000)",
    location: {
      lat: 7.3775,
      lng: 3.9470
    },
    images: [
      "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=400&h=300&fit=crop"
    ]
  },
  {
    name: "Alhaji Amala Palace",
    address: "Mokola, Ibadan, Oyo State, Nigeria",
    phone: "+2348034567890",
    whatsappNumber: "+2348034567890",
    deliveryAvailable: true,
    description: "Royal Amala experience with premium ingredients and exceptional service. Perfect for events and special occasions.",
    menu: "Premium Amala (₦800)\nRoyal Soup (₦1000)\nSpecial Stew (₦1200)\nGoat Meat (₦1500)\nStock Fish (₦1000)",
    location: {
      lat: 7.3564,
      lng: 3.9764
    },
    images: [
      "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400&h=300&fit=crop",
      "https://images.unsplash.com/photo-1540189549227-e3dd9989d318?w=400&h=300&fit=crop"
    ]
  },
  {
    name: "Iya Oyo Amala",
    address: "Oyo Road, Ibadan, Oyo State, Nigeria",
    phone: "+2348045678901",
    whatsappNumber: "+2348045678901",
    deliveryAvailable: true,
    description: "Oyo-style Amala with authentic taste and affordable prices. Student-friendly environment.",
    menu: "Student Amala (₦300)\nRegular Amala (₦500)\nEwedu (₦200)\nGbegiri (₦200)\nSmall Meat (₦400)",
    location: {
      lat: 7.4108,
      lng: 3.9348
    },
    images: [
      "https://images.unsplash.com/photo-1596662951482-23c2ef2c2ea2?w=400&h=300&fit=crop"
    ]
  },
  {
    name: "Bukky's Amala Haven",
    address: "Challenge, Ibadan, Oyo State, Nigeria",
    phone: "+2348056789012",
    whatsappNumber: "+2348056789012",
    deliveryAvailable: false,
    description: "Modern twist on traditional Amala. Clean environment with fast service and consistent quality.",
    menu: "Classic Amala (₦600)\nVegetable Soup (₦400)\nTomato Stew (₦350)\nGrilled Fish (₦900)\nAssorted (₦1100)",
    location: {
      lat: 7.3849,
      lng: 3.9280
    },
    images: [
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=300&fit=crop"
    ]
  }
];

const sampleReviews = [
  {
    userName: "Adebayo Johnson",
    rating: 5,
    comment: "The best Amala I've ever tasted! The ewedu soup was perfect and the meat was tender. Will definitely come back!",
    sentimentScore: 0.8
  },
  {
    userName: "Fatima Bello",
    rating: 4,
    comment: "Good food and nice atmosphere. The service was a bit slow but the quality made up for it.",
    sentimentScore: 0.6
  },
  {
    userName: "Chukwuemeka Okafor",
    rating: 5,
    comment: "Amazing taste! Reminds me of my grandmother's cooking. Highly recommended!",
    sentimentScore: 0.9
  },
  {
    userName: "Aisha Mohammed",
    rating: 4,
    comment: "Great food and affordable prices. The delivery was quick and the food was still hot.",
    sentimentScore: 0.7
  },
  {
    userName: "Tunde Adekunle",
    rating: 3,
    comment: "The food was okay but the portion size was small for the price. Service was friendly though.",
    sentimentScore: 0.2
  }
];

async function seedDatabase() {
  try {
    await connectDB();
    console.log('Connected to database');

    // Clear existing data
    await Spot.deleteMany({});
    await Review.deleteMany({});
    console.log('Cleared existing data');

    // Insert sample spots
    const createdSpots = await Spot.insertMany(sampleSpots);
    console.log(`Inserted ${createdSpots.length} sample spots`);

    // Insert sample reviews for each spot
    for (const spot of createdSpots) {
      const spotReviews = sampleReviews.map(review => ({
        ...review,
        spot: spot._id
      }));
      
      await Review.insertMany(spotReviews);
      console.log(`Added reviews for ${spot.name}`);
      
      // Update spot rating
      await spot.updateRating();
    }

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();