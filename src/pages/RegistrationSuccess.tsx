import { motion } from "framer-motion";
import { useSearchParams, Link } from "react-router-dom";
import { CheckCircle2, Copy, Building2, LayoutDashboard, Home, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

const RegistrationSuccess = () => {
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  
  const hotelId = searchParams.get("id") || "N/A";
  const hotelName = searchParams.get("name") || "Your Hotel";

  const copyId = () => {
    navigator.clipboard.writeText(hotelId);
    toast({ title: "Copied", description: `${hotelId} copied to clipboard` });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full glass-card rounded-3xl p-8 border border-primary/20 text-center space-y-6 shadow-2xl"
      >
        <div className="relative mx-auto w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
          >
            <CheckCircle2 className="text-emerald-500" size={48} />
          </motion.div>
          <motion.div 
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="absolute inset-0 rounded-full border-2 border-emerald-500/30"
          />
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-display font-bold text-foreground">Registration Successful!</h1>
          <p className="text-muted-foreground">Your hotel has been registered on Rooms360.</p>
        </div>

        <div className="bg-primary/5 rounded-2xl p-6 border border-primary/10 space-y-4">
          <div className="flex items-center justify-center gap-2 text-primary font-semibold">
            <Building2 size={18} />
            <span>{hotelName}</span>
          </div>
          
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-widest text-muted-foreground font-bold">Unique Hotel ID</p>
            <div className="flex items-center justify-center gap-3">
              <span className="text-4xl font-display font-black tracking-[0.2em] text-foreground">{hotelId}</span>
              <button 
                onClick={copyId}
                className="p-2 hover:bg-primary/10 rounded-lg transition-colors text-primary"
              >
                <Copy size={20} />
              </button>
            </div>
          </div>
        </div>

        <div className="text-sm text-muted-foreground bg-muted/30 rounded-xl p-4 border border-border">
          <p>📧 Welcome email sent! Check your inbox for your dashboard login credentials.</p>
        </div>

        <div className="grid grid-cols-1 gap-3 pt-4">
          <Button asChild className="w-full h-12 text-lg rounded-xl font-semibold shadow-lg shadow-primary/20">
            <Link to="/login">
              Go to Dashboard <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
          <div className="flex gap-2">
            <Button asChild variant="outline" className="flex-1 rounded-xl">
              <Link to="/">
                <Home className="mr-2 h-4 w-4" /> Home
              </Link>
            </Button>
            <Button asChild variant="outline" className="flex-1 rounded-xl">
              <Link to="/register">
                Register New
              </Link>
            </Button>
          </div>
        </div>
      </motion.div>
      
      <p className="mt-8 text-xs text-muted-foreground">
        StaySync Pro &copy; 2024 · Secure Hotel Management System
      </p>
    </div>
  );
};

export default RegistrationSuccess;
