import { useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { LoginPage } from "@/components/auth/LoginPage";
import { Header } from "@/components/layout/Header";
import { DeveloperDashboard } from "@/components/dashboard/DeveloperDashboard";
import { ManagerDashboard } from "@/components/dashboard/ManagerDashboard";

const queryClient = new QueryClient();

interface User {
  role: "developer" | "manager";
  name: string;
}

const App = () => {
  const [user, setUser] = useState<User | null>(null);

  const handleLogin = (role: "developer" | "manager", username: string) => {
    setUser({ role, name: username });
  };

  const handleLogout = () => {
    setUser(null);
  };

  if (!user) {
    return (
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <LoginPage onLogin={handleLogin} />
        </TooltipProvider>
      </QueryClientProvider>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <div className="min-h-screen bg-background">
          <Header 
            userRole={user.role} 
            userName={user.name} 
            onLogout={handleLogout} 
          />
          <main className="container mx-auto px-6 py-8">
            {user.role === "developer" ? (
              <DeveloperDashboard userName={user.name} />
            ) : (
              <ManagerDashboard userName={user.name} />
            )}
          </main>
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
