import { useState } from "react";
import Navbar from "@/components/Navbar";
import MapView from "@/components/MapView";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { MapPin, DollarSign, Clock, Navigation } from "lucide-react";

export default function DriverHome() {
  const [isOnline, setIsOnline] = useState(false);
  const [rideRequest, setRideRequest] = useState<any>(null);
  
  const user = {
    name: "Michael Chen",
    email: "michael@example.com"
  };

  const mockRequest = {
    rider: {
      name: "Sarah Johnson",
      rating: 4.8
    },
    pickup: { lat: 37.7749, lng: -122.4194, address: "123 Market St" },
    dropoff: { lat: 37.7849, lng: -122.4094, address: "456 Mission St" },
    price: 1850,
    distance: 2.3
  };

  const handleToggleOnline = () => {
    const newStatus = !isOnline;
    console.log('Driver online status:', newStatus);
    setIsOnline(newStatus);
    
    if (newStatus) {
      setTimeout(() => {
        console.log('New ride request received');
        setRideRequest(mockRequest);
      }, 2000);
    } else {
      setRideRequest(null);
    }
  };

  const handleAcceptRide = () => {
    console.log('Ride accepted');
    setRideRequest(null);
  };

  const handleRejectRide = () => {
    console.log('Ride rejected');
    setRideRequest(null);
  };

  return (
    <div className="flex h-screen flex-col">
      <Navbar user={user} onLogout={() => console.log('Logout')} />
      
      <div className="flex flex-1 flex-col lg:flex-row">
        <div className="relative h-64 lg:h-auto lg:flex-1">
          <MapView
            center={{ lat: 37.7749, lng: -122.4194 }}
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
