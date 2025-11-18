import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { MapPin } from "lucide-react";
import RoleSwitcher from "./RoleSwitcher";

interface NavbarProps {
  user?: {
    name: string;
    email: string;
    avatar?: string;
  };
  currentRole?: 'RIDER' | 'DRIVER';
  onRoleChange?: (role: 'RIDER' | 'DRIVER') => void;
  onLogout?: () => void;
}

export default function Navbar({ user, currentRole, onRoleChange, onLogout }: NavbarProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-lg">
      <div className="flex h-16 items-center justify-between gap-4 px-4">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-primary/80">
            <MapPin className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
            RideShare
          </span>
        </div>

        <div className="flex items-center gap-3">
          {user && currentRole && onRoleChange && (
            <RoleSwitcher currentRole={currentRole} onRoleChange={onRoleChange} />
          )}
          
          {user ? (
            <div className="flex items-center gap-2">
              <Avatar className="h-9 w-9">
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback className="bg-primary text-primary-foreground text-sm font-semibold">
                  {user.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  console.log('Logout clicked');
                  onLogout?.();
                }}
                data-testid="button-logout"
              >
                Sign out
              </Button>
            </div>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              data-testid="button-login"
            >
              Sign in
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
