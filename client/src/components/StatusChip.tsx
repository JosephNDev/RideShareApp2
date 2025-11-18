import { Badge } from "@/components/ui/badge";
import { Clock, Navigation, Car, CheckCircle2, XCircle } from "lucide-react";

type RideStatus = 'REQUESTED' | 'DRIVER_ASSIGNED' | 'EN_ROUTE_PICKUP' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

interface StatusChipProps {
  status: RideStatus;
}

const statusConfig = {
  REQUESTED: {
    label: 'Finding Driver',
    icon: Clock,
    className: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
  },
  DRIVER_ASSIGNED: {
    label: 'Driver Assigned',
    icon: Car,
    className: 'bg-blue-500/10 text-blue-500 border-blue-500/20'
  },
  EN_ROUTE_PICKUP: {
    label: 'Driver En Route',
    icon: Navigation,
    className: 'bg-purple-500/10 text-purple-500 border-purple-500/20 animate-pulse-soft'
  },
  IN_PROGRESS: {
    label: 'In Progress',
    icon: Navigation,
    className: 'bg-primary/10 text-primary border-primary/20 animate-pulse-soft'
  },
  COMPLETED: {
    label: 'Completed',
    icon: CheckCircle2,
    className: 'bg-green-500/10 text-green-500 border-green-500/20'
  },
  CANCELLED: {
    label: 'Cancelled',
    icon: XCircle,
    className: 'bg-destructive/10 text-destructive border-destructive/20'
  }
};

export default function StatusChip({ status }: StatusChipProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <Badge
      variant="outline"
      className={`rounded-full px-4 py-1 text-sm font-medium ${config.className}`}
      data-testid={`status-${status.toLowerCase()}`}
    >
      <Icon className="mr-2 h-4 w-4" />
      {config.label}
    </Badge>
  );
}
