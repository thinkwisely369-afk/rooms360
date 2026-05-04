import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { List, MapIcon } from "lucide-react";
import SearchBar from "@/components/SearchBar";
import PropertyCard from "@/components/PropertyCard";
import PropertyMap from "@/components/PropertyMap";
import PropertyFilters from "@/components/PropertyFilters";
import BookingForm from "@/components/BookingForm";
import { properties as seedProperties, type Property } from "@/lib/data";
import { useFavorites } from "@/hooks/useFavorites";
import Meta from "@/components/Meta";
import { useToast } from "@/hooks/use-toast";

const Index = () => {
  const [properties, setProperties] = useState<Property[]>(seedProperties);
  const { toggleFavorite, isFavorite } = useFavorites();
  const { toast } = useToast();
  const [durationType, setDurationType] = useState<"short-time" | "full-day">("short-time");
  const [searchLocation, setSearchLocation] = useState("");
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [viewMode, setViewMode] = useState<"list" | "map">("list");

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8000/api";
        const response = await fetch(`${apiUrl}/properties`);
        if (response.ok) {
          const apiData = await response.json();
          // Map API data to Property interface
          const storageBase = apiUrl.replace(/\/api$/, '/storage');
          const mappedApiData = apiData.map((p: any) => ({
            id: p.id.toString(),
            name: p.name || p.hotelName,
            location: p.address || p.city,
            image: p.main_image ? (p.main_image.startsWith('http') ? p.main_image : `${storageBase}/${p.main_image}`) : "/placeholder.jpg",
            otherImages: Array.isArray(p.other_images)
              ? p.other_images.map((img: string) => img.startsWith('http') ? img : `${storageBase}/${img}`)
              : [],
            pricePerSession: p.price_per_session || 2000,
            pricePerDay: p.price_per_day || 10000,
            privacyBadges: Array.isArray(p.privacy_badges) && p.privacy_badges.length > 0 ? p.privacy_badges : ["Discreet Entry"],
            rating: parseFloat(p.quality_rating) || 0,
            verificationRank: p.quality_rating > 0
              ? (Math.min(5, Math.max(1, Math.round(parseFloat(p.quality_rating)))) as 1|2|3|4|5)
              : undefined,
            available: true,
            lat: parseFloat(p.lat) || 6.9271,
            lng: parseFloat(p.lng) || 79.8612,
            verified: true, // They are approved at this endpoint
            registrationId: p.registration_id || p.registrationId,
            acRoomsCount: p.ac_rooms_count,
            nonAcRoomsCount: p.non_ac_rooms_count,
            totalRoomsCount: p.total_rooms_count,
          }));
          
          setProperties([...seedProperties, ...mappedApiData]);
        }
      } catch {
        toast({ variant: "destructive", title: "Could not load properties", description: "Showing cached listings." });
      }
    };
    fetchProperties();
  }, []);

  // Filters
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 50000]);
  const [selectedBadges, setSelectedBadges] = useState<string[]>([]);
  const [minRating, setMinRating] = useState(0);
  const [showVerifiedOnly, setShowVerifiedOnly] = useState(false);
  const [showAcOnly, setShowAcOnly] = useState(false);

  const activeFilterCount =
    (priceRange[0] > 0 || priceRange[1] < 50000 ? 1 : 0) +
    (selectedBadges.length > 0 ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (showVerifiedOnly ? 1 : 0) +
    (showAcOnly ? 1 : 0);

  const clearFilters = () => {
    setPriceRange([0, 50000]);
    setSelectedBadges([]);
    setMinRating(0);
    setShowVerifiedOnly(false);
    setShowAcOnly(false);
  };

  const filtered = properties.filter((p) => {
    const q = searchLocation.trim().toLowerCase();
    if (q) {
      const matches =
        p.location.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.registrationId.toLowerCase().includes(q);
      if (!matches) return false;
    }
    const price = durationType === "short-time" ? p.pricePerSession : p.pricePerDay;
    if (price < priceRange[0] || price > priceRange[1]) return false;
    if (selectedBadges.length > 0 && !selectedBadges.every((b) => p.privacyBadges.includes(b))) return false;
    if (p.rating < minRating) return false;
    if (showVerifiedOnly && !p.verified) return false;
    if (showAcOnly && (p.acRoomsCount || 0) === 0) return false;
    return true;
  });

  const handleSearch = (location: string, duration: "short-time" | "full-day") => {
    setSearchLocation(location);
    setDurationType(duration);
  };

  return (
    <div className="min-h-screen pb-24 md:pb-8">
      <Meta />
      {/* Hero */}
      <section className="px-4 pt-8 pb-6 md:pt-16 md:pb-10 text-center space-y-4">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display font-extrabold text-3xl md:text-5xl text-foreground leading-tight"
        >
          Stay Private.<br />
          <span className="text-gradient-emerald">Stay Comfortable.</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="text-muted-foreground text-sm md:text-base max-w-md mx-auto"
        >
          Book premium short-stays across Sri Lanka — discreetly and instantly.
        </motion.p>
      </section>

      {/* Search */}
      <section className="px-4 mb-6">
        <SearchBar onSearch={handleSearch} />
      </section>

      {/* Filters + View Toggle + Properties */}
      <section className="px-4 max-w-5xl mx-auto space-y-4">
        <div className="flex items-start justify-between gap-3">
          <PropertyFilters
            priceRange={priceRange}
            onPriceRangeChange={setPriceRange}
            selectedBadges={selectedBadges}
            onBadgesChange={setSelectedBadges}
            minRating={minRating}
            onMinRatingChange={setMinRating}
            showVerifiedOnly={showVerifiedOnly}
            onShowVerifiedChange={setShowVerifiedOnly}
            showAcOnly={showAcOnly}
            onShowAcChange={setShowAcOnly}
            activeCount={activeFilterCount}
            onClear={clearFilters}
          />
          <div className="flex items-center gap-1 bg-muted rounded-lg p-0.5 shrink-0">
            <button
              onClick={() => setViewMode("list")}
              className={`p-2 rounded-md transition-all ${
                viewMode === "list" ? "bg-card shadow-sm text-foreground" : "text-muted-foreground"
              }`}
              aria-label="List view"
            >
              <List size={16} />
            </button>
            <button
              onClick={() => setViewMode("map")}
              className={`p-2 rounded-md transition-all ${
                viewMode === "map" ? "bg-card shadow-sm text-foreground" : "text-muted-foreground"
              }`}
              aria-label="Map view"
            >
              <MapIcon size={16} />
            </button>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          {filtered.length} {filtered.length === 1 ? "property" : "properties"} found
        </p>

        <AnimatePresence mode="wait">
          {viewMode === "list" ? (
            <motion.div
              key="list"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-5">
                {filtered.map((property, i) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    durationType={durationType}
                    onBook={setSelectedProperty}
                    index={i}
                    isFavorite={isFavorite(property.id)}
                    onToggleFavorite={toggleFavorite}
                  />
                ))}
              </div>
              {filtered.length === 0 && (
                <p className="text-center text-muted-foreground mt-12">No properties match your filters.</p>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="map"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <PropertyMap
                properties={filtered}
                durationType={durationType}
                onSelectProperty={setSelectedProperty}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Booking Modal */}
      <AnimatePresence>
        {selectedProperty && (
          <BookingForm
            property={selectedProperty}
            durationType={durationType}
            onClose={() => setSelectedProperty(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Index;
