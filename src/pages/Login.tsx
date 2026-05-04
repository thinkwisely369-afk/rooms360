import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, LogIn, User, Lock, Key, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import Meta from "@/components/Meta";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const { toast } = useToast();

  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8000/api";
      const response = await fetch(`${apiUrl}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
          device_name: "web_browser",
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Invalid credentials");
      }

      const data = await response.json();
      const token = data.token;
      const userData = data.user;

      localStorage.setItem("user", JSON.stringify({
        email: userData.email,
        role: userData.role,
        name: userData.name,
        token: token
      }));

      toast({ title: "Login Successful", description: `Welcome back, ${userData.name}.` });
      
      if (userData.role === 'admin') {
        navigate("/admin");
      } else {
        navigate("/dashboard");
      }
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error", description: err.message });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = () => {
    setEmail("demo@rooms360.lk");
    setPassword("demo123");
    localStorage.setItem("user", JSON.stringify({ email: "demo@rooms360.lk", role: "owner", name: "Demo Owner", token: "demo-token" }));
      toast({ title: "Demo Access Granted", description: "Exploring the dashboard as a property owner." });
    navigate("/dashboard");
  };

  return (
    <div className="min-h-[80dvh] flex items-center justify-center px-4 py-12">
      <Meta
        title="Partner Login"
        description="Login to your Rooms360 partner dashboard to manage your property and bookings."
        url="https://rooms360.lk/login"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card rounded-2xl p-8 w-full max-w-md space-y-6 shadow-xl"
      >
        <div className="relative text-center space-y-2">
          <button
            onClick={() => navigate(-1)}
            className="absolute left-0 top-0 p-1.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            aria-label="Go back"
          >
            <ArrowLeft size={18} />
          </button>
          <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <LogIn className="text-primary" size={24} />
          </div>
          <h1 className="font-display font-bold text-2xl text-foreground">Partner Login</h1>
          <p className="text-sm text-muted-foreground">Access your property dashboard</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <User className="absolute left-3 top-3 text-muted-foreground" size={16} />
              <Input
                id="email"
                type="email"
                placeholder="owner@example.com"
                className="pl-10"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Password</Label>
              <button
                type="button"
                onClick={() => navigate("/forgot-password")}
                className="text-xs text-primary hover:underline"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-3 text-muted-foreground" size={16} />
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                className="pl-10"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>
          <Button type="submit" className="w-full gap-2" disabled={isLoading}>
            {isLoading ? <Loader2 size={16} className="animate-spin" /> : null}
            Sign In
          </Button>
        </form>

        <div className="relative">
          <div className="absolute inset-0 flex items-center text-muted-foreground/30">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-2 text-muted-foreground">Or demo</span>
          </div>
        </div>

        <Button 
          variant="outline" 
          className="w-full border-primary/20 hover:bg-primary/5 gap-2"
          onClick={handleDemoLogin}
        >
          <Key size={16} /> Instant Demo Access
        </Button>
        
        <p className="text-center text-xs text-muted-foreground pt-4">
          Don't have an account?{" "}
          <button onClick={() => navigate("/register")} className="text-primary hover:underline font-medium">
            Register your hotel
          </button>
        </p>
      </motion.div>
    </div>
  );
};

export default Login;
