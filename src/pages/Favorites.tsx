import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import PropertyCard from "@/components/PropertyCard";
import BookingForm from "@/components/BookingForm";
import { properties, type Property } from "@/lib/data";
import { useFavorites } from "@/hooks/useFavorites";
import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import Meta from "@/components/Meta";

const Favorites = () => {
  const { favorites, toggleFavorite, isFavorite } = useFavorites();
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const saved = properties.filter((p) => favorites.includes(p.id));

  return (
    <div className="min-h-screen pb-24 md:pb-8">
      <Meta title="Saved Properties" robots="noindex, nofollow" />
      <div className="px-4 pt-6 md:pt-10 max-w-5xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display font-bold text-2xl text-foreground">Saved Properties</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {saved.length} {saved.length === 1 ? "property" : "properties"} saved
          </p>
        </motion.div>

        {saved.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16 space-y-3"
          >
            <Heart size={40} className="mx-auto text-muted-foreground" />
            <p className="text-muted-foreground">No saved properties yet.</p>
            <p className="text-sm text-muted-foreground">
              Tap the heart icon on any property to save it here.
            </p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-5">
            {saved.map((property, i) => (
              <PropertyCard
                key={property.id}
                property={property}
                durationType="short-time"
                onBook={setSelectedProperty}
                index={i}
                isFavorite={isFavorite(property.id)}
                onToggleFavorite={toggleFavorite}
              />
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedProperty && (
          <BookingForm
            property={selectedProperty}
            durationType="short-time"
            onClose={() => setSelectedProperty(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Favorites;
