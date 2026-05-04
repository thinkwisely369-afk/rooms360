import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, User, Phone, Clock, Calendar, CheckCircle } from "lucide-react";
import type { Property } from "@/lib/data";

interface BookingFormProps {
  property: Property;
  durationType: "short-time" | "full-day";
  onClose: () => void;
}

const BookingForm = ({ property, durationType, onClose }: BookingFormProps) => {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [arrivalDate, setArrivalDate] = useState(new Date().toISOString().split("T")[0]);
  const [arrivalTime, setArrivalTime] = useState("");
  const [hasAc, setHasAc] = useState(property.acRoomsCount && property.acRoomsCount > 0 ? true : false);
  const [submitted, setSubmitted] = useState(false);

  const price = durationType === "short-time" ? property.pricePerSession : property.pricePerDay;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-foreground/40 backdrop-blur-sm z-50 flex items-end md:items-center justify-center p-0 md:p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="bg-card w-full md:max-w-md rounded-t-3xl md:rounded-2xl p-6 bottom-safe-area"
        onClick={(e) => e.stopPropagation()}
      >
        <AnimatePresence mode="wait">
          {!submitted ? (
            <motion.div key="form" exit={{ opacity: 0, x: -20 }}>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="font-display font-bold text-xl text-foreground">Book Now</h2>
                  <p className="text-sm text-muted-foreground">
                    {property.name} · LKR {price.toLocaleString()}{durationType === "short-time" ? "/session" : "/day"}
                  </p>
                </div>
                <button onClick={onClose} className="p-2 rounded-full hover:bg-muted transition-colors">
                  <X size={20} className="text-muted-foreground" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="relative">
                  <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Name or Alias"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-3 bg-muted/50 border border-border rounded-xl text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
                  />
                </div>

                <div className="relative">
                  <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="tel"
                    placeholder="Phone Number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-3 bg-muted/50 border border-border rounded-xl text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
                  />
                </div>

                <div className="relative">
                  <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="date"
                    value={arrivalDate}
                    min={new Date().toISOString().split("T")[0]}
                    onChange={(e) => setArrivalDate(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-3 bg-muted/50 border border-border rounded-xl text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
                  />
                </div>

                <div className="relative">
                  <Clock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="time"
                    placeholder="Arrival Time"
                    value={arrivalTime}
                    onChange={(e) => setArrivalTime(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-3 bg-muted/50 border border-border rounded-xl text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground px-1">
                    Select Room Type
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={property.acRoomsCount === 0}
                      onClick={() => setHasAc(true)}
                      className={`py-3 text-xs font-semibold rounded-xl border transition-all ${
                        hasAc 
                          ? "bg-primary/10 border-primary text-primary shadow-sm" 
                          : "bg-muted/30 border-transparent text-muted-foreground hover:bg-muted/50"
                      } ${property.acRoomsCount === 0 ? "opacity-30 cursor-not-allowed" : ""}`}
                    >
                      AC Room {property.acRoomsCount === 0 && "(N/A)"}
                    </button>
                    <button
                      type="button"
                      disabled={property.nonAcRoomsCount === 0}
                      onClick={() => setHasAc(false)}
                      className={`py-3 text-xs font-semibold rounded-xl border transition-all ${
                        !hasAc 
                          ? "bg-primary/10 border-primary text-primary shadow-sm" 
                          : "bg-muted/30 border-transparent text-muted-foreground hover:bg-muted/50"
                      } ${property.nonAcRoomsCount === 0 ? "opacity-30 cursor-not-allowed" : ""}`}
                    >
                      Non-AC Room {property.nonAcRoomsCount === 0 && "(N/A)"}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-primary text-primary-foreground py-3.5 rounded-xl font-semibold text-sm hover:opacity-90 transition-opacity emerald-glow"
                >
                  Confirm Booking
                </button>

                <p className="text-xs text-center text-muted-foreground">
                  Your privacy is our priority. No ID stored.
                </p>
              </form>
            </motion.div>
          ) : (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-8 space-y-4"
            >
              <div className="w-16 h-16 bg-emerald-muted rounded-full flex items-center justify-center mx-auto">
                <CheckCircle size={32} className="text-emerald" />
              </div>
              <h3 className="font-display font-bold text-xl text-foreground">Booking Confirmed!</h3>
              <p className="text-sm text-muted-foreground">
                See you on {new Date(arrivalDate).toLocaleDateString("en-LK", { weekday: "short", month: "short", day: "numeric" })} at {arrivalTime}
                <br />
                <span className="inline-block mt-1 bg-primary/5 px-2 py-0.5 rounded text-xs font-semibold text-primary">
                  {hasAc ? "Air Conditioned Room" : "Non-AC Room"}
                </span>
                <br />
                {property.name}
              </p>
              <button
                onClick={onClose}
                className="mt-4 bg-muted text-foreground py-2.5 px-6 rounded-xl text-sm font-medium hover:bg-muted/80 transition-colors"
              >
                Done
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
};

export default BookingForm;
