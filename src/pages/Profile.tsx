import { motion } from "framer-motion";
import { User, Settings, Shield, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import Meta from "@/components/Meta";

const Profile = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const userData = localStorage.getItem("user");
  const user = userData ? JSON.parse(userData) : null;

  const handleSignOut = () => {
    localStorage.removeItem("user");
    toast({ title: "Signed Out", description: "You have been logged out safely." });
    navigate("/");
  };

  return (
    <div className="min-h-screen pb-24 md:pb-8">
      <Meta title="My Profile" robots="noindex, nofollow" />
      <div className="px-4 pt-6 md:pt-10 max-w-md mx-auto space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-3"
        >
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
            <User size={32} className="text-primary" />
          </div>
          <h1 className="font-display font-bold text-xl text-foreground">
            {user ? user.name : "Guest User"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {user ? user.email : "Your privacy is our priority"}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-2"
        >
          {[
            { icon: Settings, label: "Preferences", onClick: () => {} },
            { icon: Shield, label: "Privacy Settings", onClick: () => {} },
            { icon: LogOut, label: "Sign Out", onClick: handleSignOut },
          ].map(({ icon: Icon, label, onClick }) => (
            <button
              key={label}
              onClick={onClick}
              className="w-full glass-card rounded-xl p-4 flex items-center gap-3 text-sm font-medium text-foreground hover:bg-muted/50 transition-colors"
            >
              <Icon size={18} className="text-muted-foreground" />
              {label}
            </button>
          ))}
        </motion.div>
      </div>
    </div>
  );
};

export default Profile;
