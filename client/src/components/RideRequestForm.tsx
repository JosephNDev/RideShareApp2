import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MapPin, Navigation, Loader2 } from "lucide-react";

interface RideRequestFormProps {
  onSubmit?: (data: { pickup: string; dropoff: string }) => void;
  isLoading?: boolean;
  estimatedPrice?: number;
}

export default function RideRequestForm({
  onSubmit,
  isLoading = false,
  estimatedPrice
}: RideRequestFormProps) {
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [useCurrentLocation, setUseCurrentLocation] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Form submitted:', { pickup, dropoff });
    onSubmit?.({ pickup, dropoff });
  };

  const handleUseCurrentLocation = () => {
    console.log('Using current location');
    setUseCurrentLocation(true);
    setPickup("Current Location");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="pickup" className="text-sm font-medium">
            Pickup Location
          </Label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="pickup"
              value={pickup}
              onChange={(e) => {
                setPickup(e.target.value);
                setUseCurrentLocation(false);
              }}
              placeholder="Enter pickup address"
              className="pl-10 h-12 rounded-lg"
              data-testid="input-pickup"
              disabled={useCurrentLocation}
            />
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleUseCurrentLocation}
            className="w-full justify-start gap-2 text-primary hover:text-primary"
            data-testid="button-use-location"
          >
            <Navigation className="h-4 w-4" />
            Use current location
          </Button>
        </div>

        <div className="space-y-2">
          <Label htmlFor="dropoff" className="text-sm font-medium">
            Dropoff Location
          </Label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-destructive" />
            <Input
              id="dropoff"
              value={dropoff}
              onChange={(e) => setDropoff(e.target.value)}
              placeholder="Enter destination address"
              className="pl-10 h-12 rounded-lg"
              data-testid="input-dropoff"
            />
          </div>
        </div>
      </div>

      {estimatedPrice && (
        <div className="rounded-lg border border-border bg-muted/30 p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-muted-foreground">Estimated Fare</span>
            <span className="text-2xl font-bold">
              ${(estimatedPrice / 100).toFixed(2)}
            </span>
          </div>
        </div>
      )}

      <Button
        type="submit"
        className="w-full h-12 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-base font-semibold shadow-lg"
        disabled={!pickup || !dropoff || isLoading}
        data-testid="button-request-ride"
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Finding driver...
          </>
        ) : (
          'Request Ride'
        )}
      </Button>
    </form>
  );
}
