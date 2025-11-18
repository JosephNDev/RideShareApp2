import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Star, Car } from "lucide-react";

interface DriverCardProps {
  driver: {
    name: string;
    avatar?: string;
    rating: number;
    car: {
      model: string;
      color: string;
      plate: string;
    };
  };
}

export default function DriverCard({ driver }: DriverCardProps) {
  return (
    <Card className="overflow-hidden border-border/40 bg-card/50 backdrop-blur-md">
      <div className="p-6">
        <div className="flex items-center gap-4">
          <Avatar className="h-16 w-16 ring-2 ring-primary/20">
            <AvatarImage src={driver.avatar} alt={driver.name} />
            <AvatarFallback className="bg-primary text-primary-foreground text-xl font-bold">
              {driver.name.charAt(0)}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1">
            <h3 className="text-lg font-semibold" data-testid="text-driver-name">
              {driver.name}
            </h3>
            <div className="flex items-center gap-1 mt-1">
              <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
              <span className="text-sm font-medium" data-testid="text-driver-rating">
                {driver.rating.toFixed(1)}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-3 rounded-lg bg-muted/30 p-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
            <Car className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium" data-testid="text-car-model">
              {driver.car.color} {driver.car.model}
            </p>
            <p className="text-xs text-muted-foreground" data-testid="text-car-plate">
              {driver.car.plate}
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}
