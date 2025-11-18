import { useEffect, useRef, useState } from "react";
import mapboxgl, { Map, Marker, LngLatLike } from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { MapPin, Flag, Navigation } from "lucide-react";

type Location = { lat: number; lng: number; address?: string };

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
  showUserLocation,
  onMapReady,
}: MapViewProps) {
  const mapEl = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<Map | null>(null);
  const pickupRef = useRef<Marker | null>(null);
  const dropoffRef = useRef<Marker | null>(null);
  const [mapError, setMapError] = useState<string | null>(null);

  // Initialize map once
  useEffect(() => {
    if (!mapEl.current || mapRef.current) return;

    const token = import.meta.env.VITE_MAPBOX_TOKEN;
    if (!token) {
      console.error("Missing VITE_MAPBOX_TOKEN env var.");
      setMapError("Map token not configured");
      return;
    }
    
    try {
      mapboxgl.accessToken = token;

      const start = center ?? { lat: 37.7749, lng: -122.4194 }; // SF fallback

      const map = new mapboxgl.Map({
        container: mapEl.current,
        style: "mapbox://styles/mapbox/streets-v12",
        center: [start.lng, start.lat],
        zoom: 12,
        attributionControl: false,
      });

      map.addControl(new mapboxgl.NavigationControl(), "bottom-right");
      if (showUserLocation) {
        map.addControl(
          new mapboxgl.GeolocateControl({
            positionOptions: { enableHighAccuracy: true },
            trackUserLocation: true,
          }),
          "bottom-right"
        );
      }

      map.on("load", () => {
        console.log("Map loaded");
        onMapReady?.();
      });
      
      map.on("error", (e) => {
        console.error("Map error:", e);
        setMapError("Map failed to load");
      });
      
      mapRef.current = map;

      return () => {
        pickupRef.current?.remove();
        dropoffRef.current?.remove();
        map.remove();
        mapRef.current = null;
      };
    } catch (error: any) {
      console.error("Failed to initialize map:", error);
      setMapError(error.message || "Failed to initialize map");
      // Still call onMapReady to not block the UI
      onMapReady?.();
    }
  }, []);

  // Pan when center changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !center) return;
    map.easeTo({
      center: [center.lng, center.lat] as LngLatLike,
      duration: 500,
    });
  }, [center?.lat, center?.lng]);

  // Add/update markers and fit bounds
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Pickup marker
    if (pickup) {
      if (!pickupRef.current) {
        pickupRef.current = new mapboxgl.Marker({ color: "#6d28d9" }); // purple-ish
      }
      pickupRef.current.setLngLat([pickup.lng, pickup.lat]).addTo(map);
    } else {
      pickupRef.current?.remove();
      pickupRef.current = null;
    }

    // Dropoff marker
    if (dropoff) {
      if (!dropoffRef.current) {
        dropoffRef.current = new mapboxgl.Marker({ color: "#ef4444" }); // red
      }
      dropoffRef.current.setLngLat([dropoff.lng, dropoff.lat]).addTo(map);
    } else {
      dropoffRef.current?.remove();
      dropoffRef.current = null;
    }

    // Fit both if present
    if (pickup && dropoff) {
      const bounds = new mapboxgl.LngLatBounds();
      bounds.extend([pickup.lng, pickup.lat]).extend([dropoff.lng, dropoff.lat]);
      map.fitBounds(bounds, { padding: 60, duration: 600 });
    }
  }, [pickup?.lat, pickup?.lng, dropoff?.lat, dropoff?.lng]);

  // Show fallback UI if map fails to load (e.g., WebGL not supported in test environment)
  if (mapError) {
    return (
      <div className="relative w-full h-[calc(100vh-0px)]">
        <div className="absolute inset-0 bg-gradient-to-br from-background via-muted/10 to-background/95 rounded-xl border border-border">
          <div className="flex h-full items-center justify-center">
            <div className="text-center space-y-4">
              <Navigation className="h-12 w-12 mx-auto text-muted-foreground/30" />
              <p className="text-sm text-muted-foreground">Map preview unavailable</p>
              <p className="text-xs text-muted-foreground/60">{mapError}</p>
            </div>
          </div>
          
          {/* Show location markers in fallback mode */}
          {pickup && (
            <div className="absolute left-1/3 top-1/3 flex flex-col items-center" data-location="pickup">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary shadow-lg ring-4 ring-primary/20">
                <MapPin className="h-6 w-6 text-primary-foreground" />
              </div>
              <div className="mt-2 rounded-lg bg-background/90 backdrop-blur-sm px-3 py-1 text-xs font-medium shadow-md">
                Pickup
              </div>
            </div>
          )}

          {dropoff && (
            <div className="absolute right-1/3 top-2/3 flex flex-col items-center" data-location="dropoff">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-destructive shadow-lg ring-4 ring-destructive/20">
                <Flag className="h-6 w-6 text-destructive-foreground" />
              </div>
              <div className="mt-2 rounded-lg bg-background/90 backdrop-blur-sm px-3 py-1 text-xs font-medium shadow-md">
                Dropoff
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[calc(100vh-0px)]">
      <div ref={mapEl} className="absolute inset-0 rounded-xl overflow-hidden border border-border" />
    </div>
  );
}
