import { useState } from "react";
import { Heart, Shield, Star, BadgeCheck, MessageSquare, ChevronLeft, ChevronRight, X, Images } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { Property } from "@/lib/data";
import ShareMenu from "./ShareMenu";
import ReviewsModal from "./ReviewsModal";

interface PropertyCardProps {
  property: Property;
  durationType: "short-time" | "full-day";
  onBook: (property: Property) => void;
  index: number;
  isFavorite?: boolean;
  onToggleFavorite?: (id: string) => void;
}

const PropertyCard = ({ property, durationType, onBook, index, isFavorite, onToggleFavorite }: PropertyCardProps) => {
  const price = durationType === "short-time" ? property.pricePerSession : property.pricePerDay;
  const priceLabel = durationType === "short-time" ? "/session" : "/day";
  const [showReviews, setShowReviews] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const allImages = [property.image, ...(property.otherImages?.filter(Boolean) ?? [])];
  const [imgIndex, setImgIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const prev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setImgIndex(i => (i - 1 + allImages.length) % allImages.length);
  };
  const next = (e: React.MouseEvent) => {
    e.stopPropagation();
    setImgIndex(i => (i + 1) % allImages.length);
  };

  const openLightbox = (e: React.MouseEvent) => {
    e.stopPropagation();
    setLightboxIndex(imgIndex);
    setLightboxOpen(true);
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: index * 0.1 }}
        className="glass-card rounded-2xl overflow-hidden group cursor-pointer"
        onClick={() => onBook(property)}
      >
        {/* Image area */}
        <div className="relative overflow-hidden aspect-[4/3]">
          <img
            src={allImages[imgIndex]}
            alt={property.name}
            loading={index === 0 ? undefined : "lazy"}
            width={800}
            height={600}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />

          {/* Rating badge */}
          <div className="absolute top-3 right-3 flex items-center gap-1 bg-foreground/70 backdrop-blur-sm text-background px-2.5 py-1 rounded-full text-xs font-medium">
            <Star size={12} className="fill-current" />
            {property.rating}
          </div>

          {/* Verified badge */}
          {property.verified && (
            <div className="absolute bottom-3 right-3 flex items-center gap-1 bg-primary text-primary-foreground px-2 py-1 rounded-full text-xs font-semibold shadow-lg">
              <BadgeCheck size={12} className="fill-current" />
              Agent Verified {property.verificationRank && `• ${property.verificationRank}/5`}
            </div>
          )}

          {/* Favourite */}
          {onToggleFavorite && (
            <button
              onClick={(e) => { e.stopPropagation(); onToggleFavorite(property.id); }}
              className="absolute top-3 left-3 p-2 rounded-full bg-foreground/30 backdrop-blur-sm text-background hover:bg-foreground/50 transition-colors"
              aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
            >
              <Heart size={16} className={isFavorite ? "fill-red-500 text-red-500" : ""} />
            </button>
          )}

          {/* Share */}
          <div className="absolute top-3 left-12" onClick={(e) => e.stopPropagation()}>
            <ShareMenu
              title={property.name}
              url={`https://rooms360.lk/property/${property.id}`}
              className="rounded-full bg-foreground/30 backdrop-blur-sm text-background border-none hover:bg-foreground/50 h-8 w-8"
            />
          </div>

          {/* Prev / Next arrows — only when there are multiple images */}
          {allImages.length > 1 && (
            <>
              <button
                onClick={prev}
                className="absolute left-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/40 backdrop-blur-sm text-white hover:bg-black/60 transition-colors opacity-0 group-hover:opacity-100"
                aria-label="Previous image"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                onClick={next}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/40 backdrop-blur-sm text-white hover:bg-black/60 transition-colors opacity-0 group-hover:opacity-100"
                aria-label="Next image"
              >
                <ChevronRight size={18} />
              </button>

              {/* Dot indicators */}
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                {allImages.map((_, i) => (
                  <button
                    key={i}
                    onClick={(e) => { e.stopPropagation(); setImgIndex(i); }}
                    className={`w-1.5 h-1.5 rounded-full transition-all ${i === imgIndex ? "bg-white scale-125" : "bg-white/50"}`}
                  />
                ))}
              </div>

              {/* Photo count + expand */}
              <button
                onClick={openLightbox}
                className="absolute bottom-3 left-3 flex items-center gap-1 bg-black/40 backdrop-blur-sm text-white text-[10px] font-semibold px-2 py-1 rounded-full hover:bg-black/60 transition-colors"
              >
                <Images size={11} />
                {imgIndex + 1}/{allImages.length}
              </button>
            </>
          )}
        </div>

        <div className="p-4 space-y-3">
          <div>
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-display font-semibold text-foreground">{property.name}</h3>
              <span className="font-mono text-[10px] font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded tracking-wider shrink-0">
                {property.registrationId}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">{property.location}</p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {property.privacyBadges.map((badge) => (
              <span
                key={badge}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-muted text-emerald text-xs font-medium"
              >
                <Shield size={10} />
                {badge}
              </span>
            ))}
          </div>

          <div className="flex items-center justify-between pt-1">
            <p className="font-display font-bold text-lg text-foreground">
              LKR {price.toLocaleString()}
              <span className="text-sm font-normal text-muted-foreground">{priceLabel}</span>
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={(e) => { e.stopPropagation(); setShowReviews(true); }}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors px-2 py-1.5 rounded-full hover:bg-primary/10"
              >
                <MessageSquare size={13} />
                Reviews
              </button>
              <span className="text-xs font-medium bg-primary/10 text-primary px-3 py-1.5 rounded-full">
                Book Now
              </span>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {showReviews && (
            <ReviewsModal
              propertyId={property.id}
              propertyName={property.name}
              onClose={() => setShowReviews(false)}
            />
          )}
        </AnimatePresence>
      </motion.div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
            onClick={() => setLightboxOpen(false)}
          >
            <button
              className="absolute top-4 right-4 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
              onClick={() => setLightboxOpen(false)}
            >
              <X size={22} />
            </button>

            <button
              className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
              onClick={(e) => { e.stopPropagation(); setLightboxIndex(i => (i - 1 + allImages.length) % allImages.length); }}
            >
              <ChevronLeft size={28} />
            </button>

            <motion.img
              key={lightboxIndex}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              src={allImages[lightboxIndex]}
              alt={`${property.name} photo ${lightboxIndex + 1}`}
              className="max-w-full max-h-[85dvh] rounded-xl object-contain"
              onClick={(e) => e.stopPropagation()}
            />

            <button
              className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
              onClick={(e) => { e.stopPropagation(); setLightboxIndex(i => (i + 1) % allImages.length); }}
            >
              <ChevronRight size={28} />
            </button>

            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2 items-center">
              {allImages.map((_, i) => (
                <button
                  key={i}
                  onClick={(e) => { e.stopPropagation(); setLightboxIndex(i); }}
                  className={`rounded-full transition-all ${i === lightboxIndex ? "w-6 h-2 bg-white" : "w-2 h-2 bg-white/40 hover:bg-white/70"}`}
                />
              ))}
            </div>

            <p className="absolute bottom-5 right-5 text-white/60 text-sm">
              {lightboxIndex + 1} / {allImages.length}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default PropertyCard;
