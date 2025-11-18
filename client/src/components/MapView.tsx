import { useEffect, useRef, useState } from 'react';
import { MapPin, Flag, Navigation } from 'lucide-react';

interface Location {
  lat: number;
  lng: number;
  address?: string;
}

interface MapViewProps {
  center?: Location;
  pickup?: Location;
  dropoff?: Location;
  showUserLocation?: boolean;
  onMapReady?: () => void;
}

export default function MapView({
  center,
  pickup,
  dropoff,
  showUserLocation = true,
  onMapReady
}: MapViewProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setMapLoaded(true);
      onMapReady?.();
    }, 500);
    return () => clearTimeout(timer);
  }, [onMapReady]);

  return (
    <div ref={mapContainerRef} className="relative h-full w-full bg-muted/20">
      <div className="absolute inset-0 bg-gradient-to-br from-background via-muted/10 to-background/95">
        <div className="flex h-full items-center justify-center">
          <div className="text-center space-y-2">
            <Navigation className="h-12 w-12 mx-auto text-muted-foreground/30 animate-pulse" />
            <p className="text-sm text-muted-foreground">Map loading...</p>
          </div>
        </div>
      </div>

      {pickup && (
        <div className="absolute left-1/3 top-1/3 flex flex-col items-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary shadow-lg ring-4 ring-primary/20">
            <MapPin className="h-6 w-6 text-primary-foreground" />
          </div>
          <div className="mt-2 rounded-lg bg-background/90 backdrop-blur-sm px-3 py-1 text-xs font-medium shadow-md">
            Pickup
          </div>
        </div>
      )}

      {dropoff && (
        <div className="absolute right-1/3 top-2/3 flex flex-col items-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-destructive shadow-lg ring-4 ring-destructive/20">
            <Flag className="h-6 w-6 text-destructive-foreground" />
          </div>
          <div className="mt-2 rounded-lg bg-background/90 backdrop-blur-sm px-3 py-1 text-xs font-medium shadow-md">
            Dropoff
          </div>
        </div>
      )}
    </div>
  );
}
