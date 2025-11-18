import { useState } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import RiderHome from "@/pages/RiderHome";
import DriverHome from "@/pages/DriverHome";
import RideStatusPage from "@/pages/RideStatus";
import NotFound from "@/pages/not-found";

function Router() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [currentRole, setCurrentRole] = useState<'RIDER' | 'DRIVER'>('RIDER');

  const handleLogin = (email: string, password: string) => {
    console.log('User logged in:', email);
    setIsAuthenticated(true);
  };

  const handleRegister = (name: string, email: string, password: string) => {
    console.log('User registered:', { name, email });
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    console.log('User logged out');
    setIsAuthenticated(false);
  };

  const handleRoleChange = (role: 'RIDER' | 'DRIVER') => {
    console.log('Role changed to:', role);
    setCurrentRole(role);
  };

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
          <RiderHome currentRole={currentRole} onRoleChange={handleRoleChange} />
        ) : (
          <DriverHome />
        )}
      </Route>
      <Route path="/ride/:id">
        <RideStatusPage currentRole={currentRole} onRoleChange={handleRoleChange} />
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
