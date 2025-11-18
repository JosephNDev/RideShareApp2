import DriverCard from '../DriverCard';

export default function DriverCardExample() {
  return (
    <div className="max-w-md mx-auto p-4">
      <DriverCard
        driver={{
          name: "Michael Chen",
          rating: 4.9,
          car: {
            model: "Toyota Camry",
            color: "Silver",
            plate: "ABC-1234"
          }
        }}
      />
    </div>
  );
}
