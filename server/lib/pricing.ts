// Pricing configuration
const BASE_FARE_CENTS = 300; // $3.00 base fare
const PER_KM_CENTS = 150; // $1.50 per kilometer
const MIN_FARE_CENTS = 500; // $5.00 minimum fare

// Calculate ride price based on distance
export function calculatePrice(distanceKm: number): number {
  const calculatedPrice = BASE_FARE_CENTS + Math.round(distanceKm * PER_KM_CENTS);
  return Math.max(calculatedPrice, MIN_FARE_CENTS);
}
