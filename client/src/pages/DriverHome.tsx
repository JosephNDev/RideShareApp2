import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import Navbar from "@/components/Navbar";
import MapView from "@/components/MapView";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { MapPin, DollarSign, Clock, Navigation } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getSocket, initializeSocket } from "@/lib/socket";
import type { User, Ride } from "@shared/schema";

interface DriverHomeProps {
  user: User;
  onRoleChange?: (role: 'RIDER' | 'DRIVER') => void;
  onLogout: () => void;
}

export default function DriverHome({ user, onRoleChange, onLogout }: DriverHomeProps) {
  const [isOnline, setIsOnline] = useState(false);
  const [rideRequest, setRideRequest] = useState<any>(null);
  const [driverLocation, setDriverLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setDriverLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.error('Geolocation error:', error);
          setDriverLocation({ lat: 37.7749, lng: -122.4194 });
        }
      );
    } else {
      setDriverLocation({ lat: 37.7749, lng: -122.4194 });
    }
  }, []);

  useEffect(() => {
    const socket = initializeSocket();
    if (!socket) return;

    // Listen for new ride requests (primary event)
    socket.on('ride:newRequest', (ride: Ride) => {
      console.log('New ride request received:', ride);
      if (ride.driverId === user.id) {
        setRideRequest({
          id: ride.id,
          rider: {
            name: (ride as any).rider?.name || 'Rider',
            rating: 4.8
          },
          pickup: {
            lat: ride.pickupLat,
            lng: ride.pickupLng,
            address: ride.pickupAddr || 'Pickup location'
          },
          dropoff: {
            lat: ride.dropoffLat,
            lng: ride.dropoffLng,
            address: ride.dropoffAddr || 'Dropoff location'
          },
          price: ride.priceCents,
          distance: ride.distanceKm
        });
        
        toast({
          title: "New Ride Request!",
          description: `Pickup: ${ride.pickupAddr || 'Location provided'}`
        });
      }
    });

    // Also listen for ride status updates (backup)
    socket.on('ride:statusUpdated', (ride: Ride) => {
      console.log('Ride status updated:', ride);
      if (ride.driverId === user.id) {
        if (ride.status === 'DRIVER_ASSIGNED') {
          setRideRequest({
            id: ride.id,
            rider: {
              name: (ride as any).rider?.name || 'Rider',
              rating: 4.8
            },
            pickup: {
              lat: ride.pickupLat,
              lng: ride.pickupLng,
              address: ride.pickupAddr || 'Pickup location'
            },
            dropoff: {
              lat: ride.dropoffLat,
              lng: ride.dropoffLng,
              address: ride.dropoffAddr || 'Dropoff location'
            },
            price: ride.priceCents,
            distance: ride.distanceKm
          });
        }
      }
    });

    return () => {
      socket.off('ride:newRequest');
      socket.off('ride:statusUpdated');
    };
  }, [user.id]);

  const handleToggleOnline = () => {
    const newStatus = !isOnline;
    const socket = getSocket();
    
    if (!socket) {
      toast({
        title: "Connection error",
        description: "Unable to connect to server. Please try again.",
        variant: "destructive"
      });
      return;
    }

    // Use driver location or fallback to SF coordinates
    const location = driverLocation || { lat: 37.7749, lng: -122.4194 };
    
    socket.emit('driver:updateStatus', {
      isOnline: newStatus,
      lat: location.lat,
      lng: location.lng
    });

    socket.once('driver:statusUpdated', (data) => {
      if (data.success) {
        setIsOnline(newStatus);
        toast({
          title: newStatus ? "You're online" : "You're offline",
          description: newStatus ? "You'll receive ride requests from nearby riders" : "You won't receive any ride requests"
        });
        
        if (!newStatus) {
          setRideRequest(null);
        }
      }
    });
  };

  const handleAcceptRide = () => {
    if (!rideRequest) return;
    
    console.log('Accepting ride:', rideRequest.id);
    setLocation(`/ride/${rideRequest.id}`);
  };

  const handleRejectRide = () => {
    console.log('Ride rejected');
    setRideRequest(null);
  };

  return (
    <div className="flex h-screen flex-col">
      <Navbar 
        user={user} 
        currentRole="DRIVER"
        onRoleChange={onRoleChange}
        onLogout={onLogout} 
      />
      
      <div className="flex flex-1 flex-col lg:flex-row">
        <div className="relative h-64 lg:h-auto lg:flex-1">
          <MapView
            center={driverLocation || { lat: 37.7749, lng: -122.4194 }}
            pickup={rideRequest?.pickup}
            dropoff={rideRequest?.dropoff}
            onMapReady={() => console.log('Map ready')}
          />
        </div>

        <div className="flex-1 overflow-auto bg-background p-4 lg:max-w-md">
          <div className="space-y-4">
            <Card className="border-border/40 bg-card/50 backdrop-blur-md p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`h-3 w-3 rounded-full ${isOnline ? 'bg-green-500 animate-pulse' : 'bg-muted'}`} />
                  <Label htmlFor="online-toggle" className="text-base font-semibold cursor-pointer">
                    {isOnline ? 'You are online' : 'Go online to receive rides'}
                  </Label>
                </div>
                <Switch
                  id="online-toggle"
                  checked={isOnline}
                  onCheckedChange={handleToggleOnline}
                  data-testid="switch-online"
                />
              </div>
            </Card>

            {rideRequest && (
              <Card className="border-primary/40 bg-primary/5 backdrop-blur-md animate-pulse-soft">
                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold">New Ride Request</h3>
                    <Badge className="bg-primary text-primary-foreground">
                      ${(rideRequest.price / 100).toFixed(2)}
                    </Badge>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <MapPin className="h-5 w-5 text-primary mt-0.5" />
                      <div>
                        <p className="text-xs text-muted-foreground">Pickup</p>
                        <p className="font-medium">{rideRequest.pickup.address}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Navigation className="h-5 w-5 text-destructive mt-0.5" />
                      <div>
                        <p className="text-xs text-muted-foreground">Dropoff</p>
                        <p className="font-medium">{rideRequest.dropoff.address}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 pt-2">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">~{Math.ceil(rideRequest.distance * 2)} min</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{rideRequest.distance} mi</span>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button
                      onClick={handleRejectRide}
                      variant="outline"
                      className="flex-1"
                      data-testid="button-reject"
                    >
                      Decline
                    </Button>
                    <Button
                      onClick={handleAcceptRide}
                      className="flex-1 bg-gradient-to-r from-primary to-primary/80"
                      data-testid="button-accept"
                    >
                      Accept Ride
                    </Button>
                  </div>
                </div>
              </Card>
            )}

            {!rideRequest && isOnline && (
              <Card className="border-border/40 bg-card/50 backdrop-blur-md p-8 text-center">
                <div className="flex flex-col items-center gap-3">
                  <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                    <Navigation className="h-8 w-8 text-primary animate-pulse" />
                  </div>
                  <h3 className="font-semibold">Waiting for rides...</h3>
                  <p className="text-sm text-muted-foreground">
                    You'll be notified when a nearby rider requests a ride
                  </p>
                </div>
              </Card>
            )}

            {!isOnline && (
              <Card className="border-border/40 bg-card/50 backdrop-blur-md p-8 text-center">
                <div className="flex flex-col items-center gap-3">
                  <div className="h-16 w-16 rounded-full bg-muted/30 flex items-center justify-center">
                    <Clock className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="font-semibold">You're offline</h3>
                  <p className="text-sm text-muted-foreground">
                    Toggle the switch above to start receiving ride requests
                  </p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
