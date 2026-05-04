import { useState } from "react";
import { Search, MapPin, Clock } from "lucide-react";
import { motion } from "framer-motion";

interface SearchBarProps {
  onSearch: (location: string, durationType: "short-time" | "full-day") => void;
}

const SearchBar = ({ onSearch }: SearchBarProps) => {
  const [location, setLocation] = useState("");
  const [durationType, setDurationType] = useState<"short-time" | "full-day">("short-time");

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="w-full max-w-2xl mx-auto"
    >
      <div className="glass-card rounded-2xl p-4 md:p-6 space-y-4">
        {/* Duration Toggle */}
        <div className="flex items-center justify-center gap-1 bg-muted rounded-xl p-1">
          <button
            onClick={() => { setDurationType("short-time"); onSearch(location, "short-time"); }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium transition-all ${
              durationType === "short-time"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Clock size={16} />
            Short-Time
          </button>
          <button
            onClick={() => { setDurationType("full-day"); onSearch(location, "full-day"); }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium transition-all ${
              durationType === "full-day"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Clock size={16} />
            Full-Day
          </button>
        </div>

        {/* Location + Search */}
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <MapPin size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Location, hotel name, or ID (e.g. AMB01)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-muted/50 border border-border rounded-xl text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
            />
          </div>
          <button
            onClick={() => onSearch(location, durationType)}
            className="bg-primary text-primary-foreground px-5 py-3 rounded-xl hover:opacity-90 transition-opacity emerald-glow"
          >
            <Search size={20} />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default SearchBar;
