import { useState } from 'react';
import RideRequestForm from '../RideRequestForm';

export default function RideRequestFormExample() {
  const [isLoading, setIsLoading] = useState(false);

  return (
    <div className="max-w-md mx-auto p-4">
      <RideRequestForm
        onSubmit={(data) => {
          console.log('Ride requested:', data);
          setIsLoading(true);
          setTimeout(() => setIsLoading(false), 2000);
        }}
        isLoading={isLoading}
        estimatedPrice={1850}
      />
    </div>
  );
}
