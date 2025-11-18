import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import Navbar from "@/components/Navbar";
import MapView from "@/components/MapView";
import BottomSheet from "@/components/BottomSheet";
import RideRequestForm from "@/components/RideRequestForm";
import { Button } from "@/components/ui/button";
import { MapPin } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/api";
import type { User } from "@shared/schema";

interface RiderHomeProps {
  user: User;
  currentRole?: 'RIDER' | 'DRIVER';
  onRoleChange?: (role: 'RIDER' | 'DRIVER') => void;
  onLogout: () => void;
}

export default function RiderHome({ user, currentRole = 'RIDER', onRoleChange, onLogout }: RiderHomeProps) {
  const [showSheet, setShowSheet] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.error('Geolocation error:', error);
          toast({
            title: "Location access denied",
            description: "Please enable location access to use this app.",
            variant: "destructive"
          });
          setUserLocation({ lat: 37.7749, lng: -122.4194 });
        }
      );
    } else {
      setUserLocation({ lat: 37.7749, lng: -122.4194 });
    }
  }, [toast]);

  // Simple geocoding using Nominatim (OpenStreetMap)
  const geocodeAddress = async (address: string) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=1`,
        {
          headers: {
            'User-Agent': 'RideShare-MVP'
          }
        }
      );
      const data = await response.json();
      if (data.length > 0) {
        return {
          lat: parseFloat(data[0].lat),
          lng: parseFloat(data[0].lon)
        };
      }
      return null;
    } catch (error) {
      console.error('Geocoding error:', error);
      return null;
    }
  };

  const requestRideMutation = useMutation({
    mutationFn: async (data: { pickup: string; dropoff: string }) => {
      // Geocode addresses to coordinates
      const pickupCoords = await geocodeAddress(data.pickup);
      const dropoffCoords = await geocodeAddress(data.dropoff);

      if (!pickupCoords) {
        throw new Error('Could not find pickup location');
      }
      if (!dropoffCoords) {
        throw new Error('Could not find dropoff location');
      }

      console.log('Geocoded pickup:', pickupCoords);
      console.log('Geocoded dropoff:', dropoffCoords);

      const response = await api.post('/rides/request', {
        pickupLat: pickupCoords.lat,
        pickupLng: pickupCoords.lng,
        pickupAddr: data.pickup,
        dropoffLat: dropoffCoords.lat,
        dropoffLng: dropoffCoords.lng,
        dropoffAddr: data.dropoff
      });
      return response.data;
    },
    onSuccess: (data) => {
      toast({
        title: "Driver assigned!",
        description: data.message || "Your ride has been confirmed."
      });
      setShowSheet(false);
      setLocation(`/ride/${data.ride.id}`);
    },
    onError: (error: any) => {
      toast({
        title: "Request failed",
        description: error.response?.data?.error || "Unable to find a nearby driver. Please try again.",
        variant: "destructive"
      });
    }
  });

  const handleRequestRide = (data: { pickup: string; dropoff: string }) => {
    requestRideMutation.mutate(data);
  };

  return (
    <div className="flex h-screen flex-col">
      <Navbar 
        user={user} 
        currentRole={currentRole}
        onRoleChange={onRoleChange}
        onLogout={onLogout} 
      />
      
      <div className="relative flex-1">
        <MapView
          center={userLocation || { lat: 37.7749, lng: -122.4194 }}
          showUserLocation
          onMapReady={() => console.log('Map loaded')}
        />

        <Button
          onClick={() => {
            console.log('Open ride request sheet');
            setShowSheet(true);
          }}
          className="fixed bottom-6 right-6 h-14 rounded-full bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 px-8 text-base font-semibold shadow-2xl ring-4 ring-primary/20 hover:scale-105 transition-transform"
          data-testid="button-request-ride"
        >
          <MapPin className="mr-2 h-5 w-5" />
          Request a Ride
        </Button>
      </div>

      <BottomSheet
        open={showSheet}
        onClose={() => setShowSheet(false)}
        title="Request a Ride"
      >
        <RideRequestForm
          onSubmit={handleRequestRide}
          isLoading={requestRideMutation.isPending}
          estimatedPrice={1850}
        />
      </BottomSheet>
    </div>
  );
}
