import { Heart, Home, LayoutGrid, LogIn, LogOut, Shield, User } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

const BottomNav = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const userData = localStorage.getItem("user");
  const user = userData ? (() => { try { return JSON.parse(userData); } catch { return null; } })() : null;

  const handleLogout = async () => {
    const token = user?.token;
    if (token && token !== "demo-token") {
      const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8000/api";
      fetch(`${apiUrl}/logout`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      }).catch(() => {});
    }
    localStorage.removeItem("user");
    navigate("/");
  };

  // When logged in: Explore / Saved / Dashboard / Logout (Profile via Dashboard)
  // When logged out: Explore / Saved / Login / Profile
  const navItems = user
    ? user.role === "admin"
      ? [
          { icon: Home,    label: "Explore", path: "/",       action: undefined },
          { icon: Heart,   label: "Saved",   path: "/favorites", action: undefined },
          { icon: Shield,  label: "Admin",   path: "/admin",  action: undefined },
          { icon: LogOut,  label: "Logout",  path: null,      action: handleLogout },
        ]
      : [
          { icon: Home,        label: "Explore",   path: "/",          action: undefined },
          { icon: Heart,       label: "Saved",     path: "/favorites", action: undefined },
          { icon: LayoutGrid,  label: "Dashboard", path: "/dashboard", action: undefined },
          { icon: LogOut,      label: "Logout",    path: null,         action: handleLogout },
        ]
    : [
        { icon: Home,  label: "Explore", path: "/",         action: undefined },
        { icon: Heart, label: "Saved",   path: "/favorites",action: undefined },
        { icon: LogIn, label: "Login",   path: "/login",    action: undefined },
        { icon: User,  label: "Profile", path: "/profile",  action: undefined },
      ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card/90 backdrop-blur-lg border-t border-border z-40 bottom-safe-area md:hidden">
      <div className="flex items-center justify-around py-2">
        {navItems.map(({ icon: Icon, label, path, action }) => {
          const active = path !== null && location.pathname === path;
          return (
            <button
              key={label}
              onClick={() => action ? action() : path && navigate(path)}
              className={`flex flex-col items-center gap-0.5 px-4 py-1.5 rounded-xl transition-colors ${
                active ? "text-primary" : label === "Logout" ? "text-muted-foreground hover:text-destructive" : "text-muted-foreground"
              }`}
            >
              <Icon size={22} strokeWidth={active ? 2.5 : 1.5} />
              <span className="text-[10px] font-medium">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
