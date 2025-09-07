import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Brain, TrendingUp, Users, Shield } from "lucide-react";
import { login } from "@/lib/api"; // Import login API

interface LoginPageProps {
  onLogin: (role: "developer" | "manager", username: string) => void;
}

export const LoginPage = ({ onLogin }: LoginPageProps) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [selectedRole, setSelectedRole] = useState<"developer" | "manager">("developer");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await login(username, password);
      if (res?.token) {
        localStorage.setItem("token", res.token); // Store token for API usage
        onLogin(selectedRole, username);
      } else {
        setError("Invalid credentials or missing token.");
      }
    } catch (err: any) {
      setError(err?.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  const features = [
    { icon: Brain, title: "AI Task Tracking", desc: "Log and track AI tool usage across projects" },
    { icon: TrendingUp, title: "Productivity Insights", desc: "Calculate effort saved and efficiency metrics" },
    { icon: Users, title: "Team Management", desc: "Role-based access for developers and managers" },
    { icon: Shield, title: "Secure & Structured", desc: "Replace manual Excel with secure digital workflow" },
  ];

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-6xl grid lg:grid-cols-2 gap-8 items-center">
        
        {/* Hero Section */}
        <div className="space-y-8">
          <div className="space-y-4">
            <h1 className="text-4xl lg:text-5xl font-bold leading-tight">
              <span className="bg-gradient-to-r from-primary via-info to-primary bg-clip-text text-transparent">
                AI Productivity
              </span>
              <br />
              <span className="text-foreground">Tracking Platform</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-lg">
              Transform your manual Excel processes into a streamlined, secure digital workflow for tracking AI usage and productivity gains.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {features.map((feature, index) => (
              <div key={index} className="flex items-start space-x-3 p-4 rounded-lg bg-card/50 border border-border/50">
                <div className="bg-primary/10 p-2 rounded-lg">
                  <feature.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm">{feature.title}</h3>
                  <p className="text-xs text-muted-foreground">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Login Form */}
        <div className="w-full max-w-md mx-auto">
          <Card className="border-2 shadow-lg">
            <CardHeader className="text-center space-y-2">
              <CardTitle className="text-2xl">Welcome Back</CardTitle>
              <CardDescription>Sign in to access your productivity dashboard</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="flex gap-2 mb-4">
                  <Button
                    type="button"
                    variant={selectedRole === "developer" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedRole("developer")}
                    className="flex-1"
                  >
                    Developer
                  </Button>
                  <Button
                    type="button"
                    variant={selectedRole === "manager" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedRole("manager")}
                    className="flex-1"
                  >
                    Manager
                  </Button>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter your username"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-primary to-primary-hover"
                  disabled={loading}
                >
                  {loading ? "Signing In..." : `Sign In as ${selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)}`}
                </Button>

                {error && (
                  <div className="text-red-500 text-sm text-center mt-2">{error}</div>
                )}

                <div className="text-center text-sm text-muted-foreground mt-4 space-y-2">
                  <div>Demo credentials:</div>
                  <div className="flex flex-wrap justify-center gap-2">
                    <Badge variant="outline">Developer: developer / developer</Badge>
                    <Badge variant="outline">Reviewer: reviewer / reviewer</Badge>
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};