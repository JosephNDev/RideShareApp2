import MapView from '../MapView';

export default function MapViewExample() {
  return (
    <div className="h-96">
      <MapView
        center={{ lat: 37.7749, lng: -122.4194 }}
        pickup={{ lat: 37.7749, lng: -122.4194, address: "123 Market St" }}
        dropoff={{ lat: 37.7849, lng: -122.4094, address: "456 Mission St" }}
        onMapReady={() => console.log('Map ready')}
      />
    </div>
  );
}
