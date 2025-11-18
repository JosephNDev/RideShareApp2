import { useState } from "react";
import Navbar from "@/components/Navbar";
import MapView from "@/components/MapView";
import BottomSheet from "@/components/BottomSheet";
import RideRequestForm from "@/components/RideRequestForm";
import { Button } from "@/components/ui/button";
import { MapPin } from "lucide-react";

interface RiderHomeProps {
  currentRole?: 'RIDER' | 'DRIVER';
  onRoleChange?: (role: 'RIDER' | 'DRIVER') => void;
}

export default function RiderHome({ currentRole = 'RIDER', onRoleChange }: RiderHomeProps) {
  const [showSheet, setShowSheet] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const user = {
    name: "Sarah Johnson",
    email: "sarah@example.com"
  };

  const handleRequestRide = (data: { pickup: string; dropoff: string }) => {
    console.log('Ride requested:', data);
    setIsLoading(true);
    
    setTimeout(() => {
      setIsLoading(false);
      setShowSheet(false);
      console.log('Ride assigned, navigating to status page');
    }, 2000);
  };

  return (
    <div className="flex h-screen flex-col">
      <Navbar 
        user={user} 
        currentRole={currentRole}
        onRoleChange={onRoleChange}
        onLogout={() => console.log('Logout')} 
      />
      
      <div className="relative flex-1">
        <MapView
          center={{ lat: 37.7749, lng: -122.4194 }}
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
          isLoading={isLoading}
          estimatedPrice={1850}
        />
      </BottomSheet>
    </div>
  );
}
