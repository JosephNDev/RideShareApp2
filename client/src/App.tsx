import { useState, useEffect } from "react";
import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import RiderHome from "@/pages/RiderHome";
import DriverHome from "@/pages/DriverHome";
import RideStatusPage from "@/pages/RideStatus";
import NotFound from "@/pages/not-found";

function Router() {
  const [showRegister, setShowRegister] = useState(false);
  const [currentRole, setCurrentRole] = useState<'RIDER' | 'DRIVER'>('RIDER');
  const { user, isLoading, isAuthenticated, login, register, logout } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  // Redirect to home after authentication
  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      setLocation('/');
    }
  }, [isAuthenticated, isLoading, setLocation]);

  const handleLogin = async (email: string, password: string) => {
    try {
      await login(email, password);
      toast({
        title: "Welcome back!",
        description: "You've successfully logged in."
      });
    } catch (error: any) {
      toast({
        title: "Login failed",
        description: error.response?.data?.error || "Invalid credentials",
        variant: "destructive"
      });
      throw error;
    }
  };

  const handleRegister = async (name: string, email: string, password: string) => {
    try {
      await register(name, email, password, currentRole);
      toast({
        title: "Account created!",
        description: "Welcome to RideShare."
      });
    } catch (error: any) {
      toast({
        title: "Registration failed",
        description: error.response?.data?.error || "Please try again",
        variant: "destructive"
      });
      throw error;
    }
  };

  const handleLogout = async () => {
    await logout();
    setCurrentRole('RIDER');
    toast({
      title: "Logged out",
      description: "You've been successfully logged out."
    });
  };

  const handleRoleChange = (role: 'RIDER' | 'DRIVER') => {
    setCurrentRole(role);
  };

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-12 w-12 mx-auto animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return showRegister ? (
      <Register
        onRegister={handleRegister}
        onSwitchToLogin={() => setShowRegister(false)}
      />
    ) : (
      <Login
        onLogin={handleLogin}
        onSwitchToRegister={() => setShowRegister(true)}
      />
    );
  }

  return (
    <Switch>
      <Route path="/">
        {currentRole === 'RIDER' ? (
          <RiderHome 
            user={user!}
            currentRole={currentRole} 
            onRoleChange={handleRoleChange}
            onLogout={handleLogout}
          />
        ) : (
          <DriverHome 
            user={user!}
            onRoleChange={handleRoleChange}
            onLogout={handleLogout}
          />
        )}
      </Route>
      <Route path="/ride/:id">
        <RideStatusPage 
          user={user!}
          currentRole={currentRole} 
          onRoleChange={handleRoleChange}
          onLogout={handleLogout}
        />
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
