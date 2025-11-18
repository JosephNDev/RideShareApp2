import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import MapView from "@/components/MapView";
import DriverCard from "@/components/DriverCard";
import StatusChip from "@/components/StatusChip";
import ChatPanel from "@/components/ChatPanel";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DollarSign } from "lucide-react";

type RideStatus = 'REQUESTED' | 'DRIVER_ASSIGNED' | 'EN_ROUTE_PICKUP' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

interface RideStatusPageProps {
  currentRole?: 'RIDER' | 'DRIVER';
  onRoleChange?: (role: 'RIDER' | 'DRIVER') => void;
}

export default function RideStatusPage({ currentRole = 'RIDER', onRoleChange }: RideStatusPageProps) {
  const [status, setStatus] = useState<RideStatus>('DRIVER_ASSIGNED');
  
  const user = {
    name: "Sarah Johnson",
    email: "sarah@example.com"
  };

  const driver = {
    name: "Michael Chen",
    rating: 4.9,
    car: {
      model: "Toyota Camry",
      color: "Silver",
      plate: "ABC-1234"
    }
  };

  const ride = {
    pickup: { lat: 37.7749, lng: -122.4194, address: "123 Market St" },
    dropoff: { lat: 37.7849, lng: -122.4094, address: "456 Mission St" },
    price: 1850
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      console.log('Status updated to EN_ROUTE_PICKUP');
      setStatus('EN_ROUTE_PICKUP');
    }, 3000);

    const timer2 = setTimeout(() => {
      console.log('Status updated to IN_PROGRESS');
      setStatus('IN_PROGRESS');
    }, 6000);

    return () => {
      clearTimeout(timer);
      clearTimeout(timer2);
    };
  }, []);

  return (
    <div className="flex h-screen flex-col">
      <Navbar 
        user={user} 
        currentRole={currentRole}
        onRoleChange={onRoleChange}
        onLogout={() => console.log('Logout')} 
      />
      
      <div className="flex flex-1 flex-col lg:flex-row overflow-hidden">
        <div className="relative h-64 lg:h-auto lg:flex-1">
          <MapView
            center={ride.pickup}
            pickup={ride.pickup}
            dropoff={ride.dropoff}
            onMapReady={() => console.log('Map ready')}
          />
        </div>

        <div className="flex-1 overflow-auto bg-background lg:max-w-md">
          <Tabs defaultValue="details" className="h-full flex flex-col">
            <TabsList className="w-full rounded-none border-b bg-background">
              <TabsTrigger value="details" className="flex-1" data-testid="tab-details">
                Ride Details
              </TabsTrigger>
              <TabsTrigger value="chat" className="flex-1" data-testid="tab-chat">
                Chat
              </TabsTrigger>
            </TabsList>

            <TabsContent value="details" className="flex-1 overflow-auto p-4 mt-0">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold">Your Ride</h2>
                  <StatusChip status={status} />
                </div>

                <DriverCard driver={driver} />

                <Card className="border-border/40 bg-card/50 backdrop-blur-md p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                        <DollarSign className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Estimated Fare</p>
                        <p className="text-2xl font-bold" data-testid="text-price">
                          ${(ride.price / 100).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>
                </Card>

                <Card className="border-border/40 bg-card/50 backdrop-blur-md p-4">
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">Pickup</p>
                      <p className="text-sm font-medium" data-testid="text-pickup">
                        {ride.pickup.address}
                      </p>
                    </div>
                    <div className="h-px bg-border" />
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">Dropoff</p>
                      <p className="text-sm font-medium" data-testid="text-dropoff">
                        {ride.dropoff.address}
                      </p>
                    </div>
                  </div>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="chat" className="flex-1 mt-0 p-4">
              <div className="h-full">
                <ChatPanel
                  driver={driver}
                  onSendMessage={(text) => console.log('Message sent:', text)}
                />
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
