import { useState, useEffect } from "react";
import { useRoute } from "wouter";
import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/Navbar";
import MapView from "@/components/MapView";
import DriverCard from "@/components/DriverCard";
import StatusChip from "@/components/StatusChip";
import ChatPanel from "@/components/ChatPanel";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DollarSign } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/api";
import { getSocket, initializeSocket } from "@/lib/socket";
import type { User, Ride, Message } from "@shared/schema";

interface RideStatusPageProps {
  user: User;
  currentRole?: 'RIDER' | 'DRIVER';
  onRoleChange?: (role: 'RIDER' | 'DRIVER') => void;
  onLogout: () => void;
}

export default function RideStatusPage({ user, currentRole = 'RIDER', onRoleChange, onLogout }: RideStatusPageProps) {
  const [, params] = useRoute("/ride/:id");
  const rideId = params?.id;
  const [messages, setMessages] = useState<Message[]>([]);
  const { toast } = useToast();

  const { data: rideData, isLoading, error } = useQuery({
    queryKey: ['/api/rides', rideId],
    queryFn: async () => {
      const response = await api.get(`/rides/${rideId}`);
      return response.data;
    },
    enabled: !!rideId,
    refetchInterval: 5000
  });

  const ride = rideData?.ride;

  useEffect(() => {
    if (!rideId) return;

    const socket = initializeSocket();
    if (!socket) return;

    socket.emit('ride:join', rideId);

    socket.on('ride:statusUpdated', (updatedRide: Ride) => {
      console.log('Ride status updated via socket:', updatedRide);
    });

    socket.on('message:received', (message: Message) => {
      console.log('Message received:', message);
      setMessages(prev => {
        if (prev.some(m => m.id === message.id)) return prev;
        return [...prev, message];
      });
    });

    return () => {
      socket.off('ride:statusUpdated');
      socket.off('message:received');
    };
  }, [rideId]);

  useEffect(() => {
    if (ride?.messages) {
      setMessages(ride.messages);
    }
  }, [ride?.messages]);

  const handleSendMessage = (text: string) => {
    if (!rideId) return;
    
    const socket = getSocket();
    if (!socket) {
      toast({
        title: "Connection error",
        description: "Unable to send message. Please check your connection.",
        variant: "destructive"
      });
      return;
    }

    socket.emit('message:send', {
      rideId,
      text
    });
  };

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-12 w-12 mx-auto animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-muted-foreground">Loading ride details...</p>
        </div>
      </div>
    );
  }

  if (error || !ride) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-destructive">Failed to load ride details</p>
          <p className="text-sm text-muted-foreground">
            {(error as any)?.response?.data?.error || 'Please try again later'}
          </p>
        </div>
      </div>
    );
  }

  const driver = ride.driver ? {
    name: ride.driver.name,
    rating: ride.driver.driverProfile?.rating || 0,
    car: {
      model: ride.driver.driverProfile?.carModel || 'Unknown',
      color: ride.driver.driverProfile?.carColor || 'Unknown',
      plate: ride.driver.driverProfile?.carPlate || 'Unknown'
    }
  } : null;

  return (
    <div className="flex h-screen flex-col">
      <Navbar 
        user={user} 
        currentRole={currentRole}
        onRoleChange={onRoleChange}
        onLogout={onLogout} 
      />
      
      <div className="flex flex-1 flex-col lg:flex-row overflow-hidden">
        <div className="relative h-64 lg:h-auto lg:flex-1">
          <MapView
            center={{ lat: ride.pickupLat, lng: ride.pickupLng }}
            pickup={{ lat: ride.pickupLat, lng: ride.pickupLng, address: ride.pickupAddr || '' }}
            dropoff={{ lat: ride.dropoffLat, lng: ride.dropoffLng, address: ride.dropoffAddr || '' }}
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
                  <StatusChip status={ride.status} />
                </div>

                {driver && <DriverCard driver={driver} />}

                <Card className="border-border/40 bg-card/50 backdrop-blur-md p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                        <DollarSign className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Estimated Fare</p>
                        <p className="text-2xl font-bold" data-testid="text-price">
                          ${(ride.priceCents / 100).toFixed(2)}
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
                        {ride.pickupAddr || 'Pickup location'}
                      </p>
                    </div>
                    <div className="h-px bg-border" />
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">Dropoff</p>
                      <p className="text-sm font-medium" data-testid="text-dropoff">
                        {ride.dropoffAddr || 'Dropoff location'}
                      </p>
                    </div>
                  </div>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="chat" className="flex-1 mt-0 p-4">
              <div className="h-full">
                <ChatPanel
                  driver={driver || undefined}
                  onSendMessage={handleSendMessage}
                />
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
