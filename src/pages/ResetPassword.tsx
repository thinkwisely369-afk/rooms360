import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, KeyRound, Lock, Loader2, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import Meta from "@/components/Meta";

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const email = searchParams.get("email") ?? "";

  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [done, setDone] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== passwordConfirmation) {
      toast({ variant: "destructive", title: "Passwords don't match" });
      return;
    }
    setIsLoading(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8000/api";
      const res = await fetch(`${apiUrl}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ email, token, password, password_confirmation: passwordConfirmation }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Reset failed");
      setDone(true);
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error", description: err.message });
    } finally {
      setIsLoading(false);
    }
  };

  if (!token || !email) {
    return (
      <div className="min-h-[80dvh] flex items-center justify-center px-4">
        <div className="text-center space-y-3">
          <p className="text-muted-foreground">Invalid reset link.</p>
          <Button onClick={() => navigate("/forgot-password")}>Request a new link</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80dvh] flex items-center justify-center px-4 py-12">
      <Meta title="Reset Password" description="Set a new password for your Rooms360 account." url="https://rooms360.lk/reset-password" />
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card rounded-2xl p-8 w-full max-w-md space-y-6 shadow-xl"
      >
        <div className="relative text-center space-y-2">
          <button
            onClick={() => navigate("/login")}
            className="absolute left-0 top-0 p-1.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            aria-label="Back to login"
          >
            <ArrowLeft size={18} />
          </button>
          <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <KeyRound className="text-primary" size={24} />
          </div>
          <h1 className="font-display font-bold text-2xl text-foreground">Set New Password</h1>
          <p className="text-sm text-muted-foreground">Choose a strong password for <span className="font-medium">{email}</span></p>
        </div>

        {done ? (
          <div className="text-center space-y-4 py-4">
            <p className="text-sm text-foreground font-medium">Password updated!</p>
            <p className="text-xs text-muted-foreground">You can now log in with your new password.</p>
            <Button className="w-full" onClick={() => navigate("/login")}>
              Go to Login
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password">New password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 text-muted-foreground" size={16} />
                <Input
                  id="password"
                  type={showPw ? "text" : "password"}
                  placeholder="Min 8 characters"
                  className="pl-10 pr-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
                  tabIndex={-1}
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm">Confirm new password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 text-muted-foreground" size={16} />
                <Input
                  id="confirm"
                  type={showPw ? "text" : "password"}
                  placeholder="Repeat password"
                  className="pl-10"
                  value={passwordConfirmation}
                  onChange={(e) => setPasswordConfirmation(e.target.value)}
                  required
                />
              </div>
            </div>
            <Button type="submit" className="w-full gap-2" disabled={isLoading}>
              {isLoading ? <Loader2 size={16} className="animate-spin" /> : null}
              Update Password
            </Button>
          </form>
        )}
      </motion.div>
    </div>
  );
};

export default ResetPassword;
