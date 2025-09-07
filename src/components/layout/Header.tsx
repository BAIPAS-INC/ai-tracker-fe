import { Button } from "@/components/ui/button";
import { LogOut, User } from "lucide-react";
import { logout } from "@/lib/api"; // Import logout API

interface HeaderProps {
  userRole: "developer" | "manager";
  userName: string;
  onLogout: () => void;
}

export const Header = ({ userRole, userName, onLogout }: HeaderProps) => {
  const handleLogoutClick = async () => {
    try {
      await logout(); // Call API to logout
    } catch (error) {
      // Optionally handle error (e.g., show toast)
      console.error("Logout failed:", error);
    }
    localStorage.removeItem("token"); // Remove token from localStorage
    onLogout(); // Notify parent to update UI/state
  };

  return (
    <header className="bg-card border-b border-border px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-info bg-clip-text text-transparent">
            AI Productivity Tracker
          </h1>
          <div className="hidden md:flex items-center space-x-2 text-sm text-muted-foreground">
            <User className="h-4 w-4" />
            <span>{userName}</span>
            <span className="px-2 py-1 bg-primary/10 text-primary rounded-full text-xs font-medium">
              {userRole.charAt(0).toUpperCase() + userRole.slice(1)}
            </span>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleLogoutClick}
          className="flex items-center space-x-2"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </Button>
      </div>
    </header>
  );
};