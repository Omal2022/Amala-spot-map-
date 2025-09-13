"use client";

import { useState, useEffect, useRef } from "react";
import { Loader } from "@googlemaps/js-api-loader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Star, MapPin, Phone, MessageCircle, TrendingUp, Filter, Plus, Navigation } from "lucide-react";

export default function Home() {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]); // centralized marker management
  const [spots, setSpots] = useState([]);
  const [filteredSpots, setFilteredSpots] = useState([]);
  const [selectedSpot, setSelectedSpot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mapError, setMapError] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [locationError, setLocationError] = useState(null);
  const [searchRadius, setSearchRadius] = useState(10); // km
  const [filters, setFilters] = useState({
    delivery: false,
    rating: "all",
    trending: false,
    bestComments: false,
    socialMentions: false,
    nearby: false
  });
  const [trendingSpots, setTrendingSpots] = useState([]);

  // Initialize Google Maps
  useEffect(() => {
    let cancelled = false;
    const initMap = async () => {
      if (!process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY === "your_google_maps_api_key_here") {
        setMapError("Google Maps API key is not configured. Please add your API key to .env.local");
        setLoading(false);
        return;
      }

      try {
        const loader = new Loader({
          apiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
          version: "weekly",
          libraries: ["places"]
        });

        // load attaches window.google
        await loader.load();

        if (cancelled) return;

        if (!mapRef.current) {
          setMapError("Map container not available.");
          setLoading(false);
          return;
        }

        const map = new window.google.maps.Map(mapRef.current, {
          center: { lat: 7.3775, lng: 3.9470 }, // Default to Ibadan, Nigeria
          zoom: 12,
          styles: [
            {
              featureType: "poi",
              elementType: "labels",
              stylers: [{ visibility: "off" }],
            },
          ],
          mapTypeControl: true,
          streetViewControl: true,
          fullscreenControl: true,
        });

        mapInstanceRef.current = map;
        setMapError(null);

        // fetch data and user location after map is ready
        await fetchSpots(); // initial fetch
        fetchTrendingSpots();
        getUserLocation();

        setLoading(false);
      } catch (error) {
        console.error("Error initializing Google Maps:", error);
        setMapError("Failed to load Google Maps. Please check your API key and internet connection.");
        setLoading(false);
      }
    };

    initMap();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Get user's current location
  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setUserLocation(location);
          setLocationError(null);

          // Center map on user location
          const map = mapInstanceRef.current;
          if (map) {
            map.setCenter(location);
            map.setZoom(14);
          }
        },
        (error) => {
          setLocationError("Unable to get your location. Please enable location services.");
          console.error("Geolocation error:", error);
        }
      );
    } else {
      setLocationError("Geolocation is not supported by this browser.");
    }
  };

  // Calculate distance between two points (returns kilometers)
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // Format distance for display
  const formatDistance = (distanceKm) => {
    if (distanceKm < 1) {
      return `${Math.round(distanceKm * 1000)}m`;
    }
    return `${distanceKm.toFixed(1)}km`;
  };

  // Fetch spots from API
  const fetchSpots = async () => {
    setLoading(true);
    try {
      let url = "/api/spots";

      // Add location-based filtering if user location is available
      if (userLocation) {
        // radius expected in meters by your API per original code
        url += `?lat=${userLocation.lat}&lng=${userLocation.lng}&radius=${searchRadius * 1000}`;
      }

      const response = await fetch(url);
      if (!response.ok) throw new Error(`Failed to fetch spots: ${response.statusText}`);
      const data = await response.json();
      setSpots(data);
      setFilteredSpots(data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching spots:", error);
      setLoading(false);
    }
  };

  // Fetch trending spots
  const fetchTrendingSpots = async () => {
    try {
      const response = await fetch("/api/trending");
      if (!response.ok) throw new Error("Failed to fetch trending spots");
      const data = await response.json();
      setTrendingSpots(data);
    } catch (error) {
      console.error("Error fetching trending spots:", error);
    }
  };

  // Apply filters
  useEffect(() => {
    let filtered = [...spots];

    if (filters.delivery) {
      filtered = filtered.filter(spot => spot.deliveryAvailable);
    }

    if (filters.rating !== "all") {
      const minRating = parseInt(filters.rating, 10);
      filtered = filtered.filter(spot => (spot.averageRating || 0) >= minRating);
    }

    if (filters.trending) {
      filtered = filtered.filter(spot => trendingSpots.some(trending => trending._id === spot._id));
    }

    if (filters.nearby && userLocation) {
      filtered = filtered.filter(spot => {
        const distance = calculateDistance(
          userLocation.lat,
          userLocation.lng,
          spot.location.lat,
          spot.location.lng
        );
        return distance <= searchRadius;
      });
    }

    setFilteredSpots(filtered);
  }, [spots, filters, trendingSpots, userLocation, searchRadius]);

  // Refetch spots when location or radius changes
  useEffect(() => {
    if (userLocation) {
      fetchSpots();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userLocation, searchRadius]);

  // Marker management: clear previous markers and add new ones for current filteredSpots and user location
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !window.google) return;

    // Clear existing markers
    markersRef.current.forEach(m => {
      try { m.setMap(null); } catch (e) { /* ignore */ }
    });
    markersRef.current = [];

    // Add user marker if available
    if (userLocation) {
      const userMarker = new window.google.maps.Marker({
        position: userLocation,
        map: map,
        title: "Your Location",
        icon: {
          url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%230000FF'%3E%3Cpath d='M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z'/%3E%3C/svg%3E",
          scaledSize: new window.google.maps.Size(32, 32),
        },
      });
      markersRef.current.push(userMarker);
    }

    // Add spot markers
    filteredSpots.forEach(spot => {
      if (!spot.location) return;
      const marker = new window.google.maps.Marker({
        position: { lat: spot.location.lat, lng: spot.location.lng },
        map: map,
        title: spot.name,
        icon: {
          url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23ef4444'%3E%3Cpath d='M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z'/%3E%3C/svg%3E",
          scaledSize: new window.google.maps.Size(32, 32),
        },
      });

      marker.addListener("click", () => {
        setSelectedSpot(spot);
        map.panTo({ lat: spot.location.lat, lng: spot.location.lng });
        map.setZoom(15);
      });

      markersRef.current.push(marker);
    });
  }, [filteredSpots, userLocation]);

  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({
      ...prev,
      [filterName]: value
    }));
  };

  const renderStars = (rating = 0) => {
    const r = Math.round(rating);
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${i < r ? "text-yellow-400 fill-current" : "text-gray-300"}`}
      />
    ));
  };

  return (
    <div className="flex flex-col md:flex-row h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-full md:w-96 bg-white shadow-lg overflow-y-auto max-h-[50vh] md:max-h-full">
        <div className="p-4 md:p-6">
          <div className="flex items-center justify-between mb-4 md:mb-6">
            <h1 className="text-xl md:text-2xl font-bold text-gray-900">Amala Map</h1>
            <Button
              onClick={() => window.open("/register", "_blank")}
              className="flex items-center text-sm md:text-base"
            >
              <Plus className="w-4 h-4 mr-1 md:mr-2" />
              Register Spot
            </Button>
          </div>
          {/* Location Controls */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Navigation className="w-5 h-5" />
                Your Location
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                onClick={getUserLocation}
                className="w-full flex items-center"
                variant={userLocation ? "default" : "outline"}
              >
                <Navigation className="w-4 h-4 mr-2" />
                {userLocation ? "Update Location" : "Use My Location"}
              </Button>

              {locationError && (
                <p className="text-sm text-red-600">{locationError}</p>
              )}

              {userLocation && (
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="radius">Search Radius</Label>
                    <Select value={searchRadius.toString()} onValueChange={(value) => setSearchRadius(parseInt(value, 10))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="5">5 km</SelectItem>
                        <SelectItem value="10">10 km</SelectItem>
                        <SelectItem value="25">25 km</SelectItem>
                        <SelectItem value="50">50 km</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center justify-between">
                    <Label htmlFor="nearby">Nearby Only</Label>
                    <Switch
                      id="nearby"
                      checked={filters.nearby}
                      onCheckedChange={(checked) => handleFilterChange("nearby", checked)}
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Filters */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="w-5 h-5" />
                Filters
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="delivery">Delivery Available</Label>
                <Switch
                  id="delivery"
                  checked={filters.delivery}
                  onCheckedChange={(checked) => handleFilterChange("delivery", checked)}
                />
              </div>

              <div>
                <Label htmlFor="rating">Minimum Rating</Label>
                <Select value={filters.rating} onValueChange={(value) => handleFilterChange("rating", value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Ratings</SelectItem>
                    <SelectItem value="4">4+ Stars</SelectItem>
                    <SelectItem value="3">3+ Stars</SelectItem>
                    <SelectItem value="2">2+ Stars</SelectItem>
                    <SelectItem value="1">1+ Stars</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="trending">Trending Only</Label>
                <Switch
                  id="trending"
                  checked={filters.trending}
                  onCheckedChange={(checked) => handleFilterChange("trending", checked)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Trending Section */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Trending Now
              </CardTitle>
            </CardHeader>
            <CardContent>
              {trendingSpots.length > 0 ? (
                <div className="space-y-3">
                  {trendingSpots.slice(0, 5).map((spot, index) => (
                    <div key={spot._id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <Badge variant="secondary">{index + 1}</Badge>
                      <div className="flex-1">
                        <h3 className="font-medium text-sm">{spot.name}</h3>
                        <div className="flex items-center gap-1">
                          {renderStars(Math.round(spot.averageRating))}
                          <span className="text-xs text-gray-500">({spot.reviewCount})</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No trending spots available</p>
              )}
            </CardContent>
          </Card>

          {/* Spots List */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Amala Spots ({filteredSpots.length})</h2>
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
                <p className="mt-2 text-sm text-gray-500">Loading spots...</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredSpots.map((spot) => (
                  <Card key={spot._id} className="cursor-pointer hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-semibold text-lg">{spot.name}</h3>
                        {spot.deliveryAvailable && (
                          <Badge variant="secondary">Delivery</Badge>
                        )}
                      </div>

                      <div className="flex items-center gap-2 mb-2">
                        <div className="flex items-center gap-1">
                          {renderStars(Math.round(spot.averageRating))}
                          <span className="text-sm text-gray-500">({spot.reviewCount})</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                        <MapPin className="w-4 h-4" />
                        <span>{spot.address}</span>
                        {userLocation && spot.location && (
                          <span className="text-blue-600 font-medium">
                            ({formatDistance(calculateDistance(userLocation.lat, userLocation.lng, spot.location.lat, spot.location.lng))})
                          </span>
                        )}
                      </div>

                      {spot.phone && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Phone className="w-4 h-4" />
                          <span>{spot.phone}</span>
                        </div>
                      )}

                      <Button
                        className="w-full mt-3"
                        onClick={() => {
                          setSelectedSpot(spot);
                          const map = mapInstanceRef.current;
                          if (map && spot.location) {
                            map.panTo({ lat: spot.location.lat, lng: spot.location.lng });
                            map.setZoom(15);
                          }
                        }}
                      >
                        View on Map
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div >

      {/* Map */}
      <div className="flex-1 relative h-[50vh] md:h-full">
        {
          mapError ? (
            <div className="w-full h-full bg-gray-200 flex items-center justify-center" >
              <div className="text-center p-8 bg-white rounded-lg shadow-lg">
                <div className="text-red-600 mb-4">
                  <svg className="w-16 h-16 mx-auto" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Map Loading Error</h3>
                <p className="text-gray-600 mb-4">{mapError}</p>
                <div className="space-y-2 text-sm text-gray-500">
                  <p><strong>To fix this issue:</strong></p>
                  <ol className="list-decimal list-inside space-y-1 text-left">
                    <li>Get a Google Maps API key from https://console.cloud.google.com/</li>
                    <li>Enable "Maps JavaScript API" and "Places API"</li>
                    <li>Update your API key in .env.local</li>
                    <li>Restart the development server</li>
                  </ol>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div ref={mapRef} className="w-full h-full" />
              {!mapInstanceRef.current && !mapError && (
                <div className="absolute inset-0 bg-gray-200 flex items-center justify-center">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading map...</p>
                  </div>
                </div>
              )}
            </>
          )
        }

        {/* Selected Spot Detail Card */}
        {selectedSpot && (
          <div className="absolute top-2 right-2 w-full max-w-xs md:max-w-md bg-white rounded-lg shadow-xl">
            <div className="p-4 md:p-6">
              <div className="flex items-start justify-between mb-3 md:mb-4">
                <h2 className="text-lg md:text-xl font-bold">{selectedSpot.name}</h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedSpot(null)}
                >
                </Button>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    {renderStars(Math.round(selectedSpot.averageRating))}
                    <span className="text-sm text-gray-500">({selectedSpot.reviewCount} reviews)</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <MapPin className="w-4 h-4" />
                  <span>{selectedSpot.address}</span>
                  {userLocation && selectedSpot.location && (
                    <span className="text-blue-600 font-medium">
                      ({formatDistance(calculateDistance(userLocation.lat, userLocation.lng, selectedSpot.location.lat, selectedSpot.location.lng))})
                    </span>
                  )}
                </div>

                {selectedSpot.phone && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Phone className="w-4 h-4" />
                    <span>{selectedSpot.phone}</span>
                  </div>
                )}

                {selectedSpot.whatsappNumber && (
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => window.open(`https://wa.me/${selectedSpot.whatsappNumber}`, "_blank")}
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Contact on WhatsApp
                  </Button>
                )}

                <Button
                  className="w-full"
                  onClick={() => window.open(`/spot/${selectedSpot._id}`, "_blank")}
                >
                  View Details & Reviews
                </Button>
              </div>
            </div>
          </div>
        )
        }
      </div >
    </div >
  );
}
