import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SlidersHorizontal, X, Star, Shield, ChevronDown, BadgeCheck, Wind } from "lucide-react";

interface FiltersProps {
  priceRange: [number, number];
  onPriceRangeChange: (range: [number, number]) => void;
  selectedBadges: string[];
  onBadgesChange: (badges: string[]) => void;
  minRating: number;
  onMinRatingChange: (rating: number) => void;
  showVerifiedOnly: boolean;
  onShowVerifiedChange: (show: boolean) => void;
  showAcOnly: boolean;
  onShowAcChange: (show: boolean) => void;
  activeCount: number;
  onClear: () => void;
}

const allBadges = ["Discreet Entry", "No ID Storage", "Private Parking", "Self Check-in"];
const ratingOptions = [0, 4.0, 4.5, 4.8, 5.0];

const PropertyFilters = ({
  priceRange,
  onPriceRangeChange,
  selectedBadges,
  onBadgesChange,
  minRating,
  onMinRatingChange,
  showVerifiedOnly,
  onShowVerifiedChange,
  showAcOnly,
  onShowAcChange,
  activeCount,
  onClear,
}: FiltersProps) => {
  const [open, setOpen] = useState(false);

  const toggleBadge = (badge: string) => {
    onBadgesChange(
      selectedBadges.includes(badge)
        ? selectedBadges.filter((b) => b !== badge)
        : [...selectedBadges, badge]
    );
  };

  return (
    <div className="w-full">
      <button
        onClick={() => setOpen(!open)}
        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
          activeCount > 0
            ? "bg-primary/10 border-primary/20 text-primary"
            : "bg-card border-border text-muted-foreground hover:text-foreground"
        }`}
      >
        <SlidersHorizontal size={15} />
        Filters
        {activeCount > 0 && (
          <span className="bg-primary text-primary-foreground text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
            {activeCount}
          </span>
        )}
        <ChevronDown size={14} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="glass-card rounded-2xl p-5 mt-3 space-y-5">
              {/* Price Range */}
              <div className="space-y-2.5">
                <label className="text-sm font-semibold text-foreground">Price Range (LKR)</label>
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <input
                      type="number"
                      value={priceRange[0]}
                      onChange={(e) => onPriceRangeChange([Number(e.target.value), priceRange[1]])}
                      placeholder="Min"
                      className="w-full px-3 py-2 bg-muted/50 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                  <span className="text-muted-foreground text-xs">to</span>
                  <div className="flex-1">
                    <input
                      type="number"
                      value={priceRange[1]}
                      onChange={(e) => onPriceRangeChange([priceRange[0], Number(e.target.value)])}
                      placeholder="Max"
                      className="w-full px-3 py-2 bg-muted/50 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                </div>
              </div>

              {/* Privacy Badges */}
              <div className="space-y-2.5">
                <label className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                  <Shield size={14} />
                  Privacy Features
                </label>
                <div className="flex flex-wrap gap-2">
                  {allBadges.map((badge) => {
                    const active = selectedBadges.includes(badge);
                    return (
                      <button
                        key={badge}
                        onClick={() => toggleBadge(badge)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                          active
                            ? "bg-emerald-muted border-emerald/30 text-emerald"
                            : "bg-muted/50 border-border text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {badge}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Rating */}
              <div className="space-y-2.5">
                <label className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                  <Star size={14} />
                  Minimum Rating
                </label>
                <div className="flex gap-2">
                  {ratingOptions.map((r) => (
                    <button
                      key={r}
                      onClick={() => onMinRatingChange(r)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                        minRating === r
                          ? "bg-primary/10 border-primary/20 text-primary"
                          : "bg-muted/50 border-border text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {r === 0 ? "Any" : `${r}+`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Verified Only */}
              <div className="space-y-4">
                <div className="space-y-2.5">
                  <label className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                    <BadgeCheck size={14} />
                    Agent Verification
                  </label>
                  <button
                    onClick={() => onShowVerifiedChange(!showVerifiedOnly)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium border transition-all ${
                      showVerifiedOnly
                        ? "bg-primary/10 border-primary/20 text-primary"
                        : "bg-muted/50 border-border text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <span>Show only agent-verified properties</span>
                    <div
                      className={`w-8 h-4 rounded-full transition-colors ${
                        showVerifiedOnly ? "bg-primary" : "bg-muted-foreground/30"
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${
                          showVerifiedOnly ? "translate-x-4" : "translate-x-0"
                        }`}
                      />
                    </div>
                  </button>
                </div>

                <div className="space-y-2.5">
                  <label className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                    <Wind size={14} />
                    Comfort Features
                  </label>
                  <button
                    onClick={() => onShowAcChange(!showAcOnly)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium border transition-all ${
                      showAcOnly
                        ? "bg-primary/10 border-primary/20 text-primary"
                        : "bg-muted/50 border-border text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <span>Show properties with AC rooms</span>
                    <div
                      className={`w-8 h-4 rounded-full transition-colors ${
                        showAcOnly ? "bg-primary" : "bg-muted-foreground/30"
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${
                          showAcOnly ? "translate-x-4" : "translate-x-0"
                        }`}
                      />
                    </div>
                  </button>
                </div>
              </div>

              {/* Clear */}
              {activeCount > 0 && (
                <button
                  onClick={onClear}
                  className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X size={12} />
                  Clear all filters
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PropertyFilters;
