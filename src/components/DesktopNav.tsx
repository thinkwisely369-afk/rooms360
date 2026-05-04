import { useLocation, useNavigate } from "react-router-dom";
import { Building2, Heart, Home, LayoutGrid, LogOut, Shield } from "lucide-react";
import ShareMenu from "./ShareMenu";

const DesktopNav = () => {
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

  return (
    <header className="hidden md:flex items-center justify-between px-8 py-3 border-b border-border bg-card/80 backdrop-blur-lg sticky top-0 z-40">
      <button onClick={() => navigate("/")} className="flex items-center">
        <img src="/Room-360-logo.png" alt="Rooms360" className="h-10 w-auto object-contain" />
      </button>
      <nav className="flex items-center gap-1">
        {[
          { icon: Home, label: "Explore", path: "/" },
          { icon: Heart, label: "Saved", path: "/favorites" },
          { icon: Building2, label: "Register", path: "/register" },
        ].map(({ icon: Icon, label, path }) => {
          const active = location.pathname === path;
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon size={18} />
              {label}
            </button>
          );
        })}
        {user?.role === "admin" && (
          <button
            onClick={() => navigate("/admin")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              location.pathname === "/admin" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Shield size={18} />
            Admin
          </button>
        )}
        {user ? (
          <>
            {user.role !== "admin" && (
              <button
                onClick={() => navigate("/dashboard")}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                  location.pathname === "/dashboard" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <LayoutGrid size={18} />
                Dashboard
              </button>
            )}
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-muted-foreground hover:text-destructive transition-colors"
            >
              <LogOut size={18} />
              Logout
            </button>
          </>
        ) : (
          <button
            onClick={() => navigate("/login")}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors ml-2"
          >
            Partner Login
          </button>
        )}
        <div className="ml-2">
          <ShareMenu 
            variant="ghost" 
            size="sm" 
            title="Rooms360 — Private Short-Stays in Sri Lanka"
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground h-auto"
          />
        </div>
      </nav>
    </header>
  );
};

export default DesktopNav;
