import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { User, Car } from "lucide-react";

interface RoleSwitcherProps {
  currentRole: 'RIDER' | 'DRIVER';
  onRoleChange: (role: 'RIDER' | 'DRIVER') => void;
}

export default function RoleSwitcher({ currentRole, onRoleChange }: RoleSwitcherProps) {
  return (
    <Card className="border-border/40 bg-card/50 backdrop-blur-md p-1">
      <div className="flex gap-1">
        <Button
          variant={currentRole === 'RIDER' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => {
            console.log('Switched to RIDER mode');
            onRoleChange('RIDER');
          }}
          className="flex-1 gap-2"
          data-testid="button-role-rider"
        >
          <User className="h-4 w-4" />
          Rider
        </Button>
        <Button
          variant={currentRole === 'DRIVER' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => {
            console.log('Switched to DRIVER mode');
            onRoleChange('DRIVER');
          }}
          className="flex-1 gap-2"
          data-testid="button-role-driver"
        >
          <Car className="h-4 w-4" />
          Driver
        </Button>
      </div>
    </Card>
  );
}
