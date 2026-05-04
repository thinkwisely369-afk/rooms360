import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Star, Shield, BadgeCheck } from "lucide-react";
import type { Property } from "@/lib/data";

// Fix default marker icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

const emeraldIcon = new L.DivIcon({
  className: "",
  html: `<div style="width:32px;height:32px;background:hsl(160,84%,39%);border:3px solid white;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,0.3);"></div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -20],
});

interface FitBoundsProps {
  properties: Property[];
}

const FitBounds = ({ properties }: FitBoundsProps) => {
  const map = useMap();
  useEffect(() => {
    if (properties.length > 0) {
      const bounds = L.latLngBounds(properties.map((p) => [p.lat, p.lng]));
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 10 });
    }
  }, [properties, map]);
  return null;
};

interface PropertyMapProps {
  properties: Property[];
  durationType: "short-time" | "full-day";
  onSelectProperty: (property: Property) => void;
}

const PropertyMap = ({ properties, durationType, onSelectProperty }: PropertyMapProps) => {
  return (
    <div className="w-full h-[350px] md:h-[450px] rounded-2xl overflow-hidden border border-border">
      <MapContainer
        center={[7.0, 80.0]}
        zoom={8}
        className="w-full h-full z-0"
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds properties={properties} />
        {properties.map((property) => {
          const price = durationType === "short-time" ? property.pricePerSession : property.pricePerDay;
          const label = durationType === "short-time" ? "/session" : "/day";
          return (
            <Marker key={property.id} position={[property.lat, property.lng]} icon={emeraldIcon}>
              <Popup>
                <div
                  className="cursor-pointer min-w-[200px]"
                  onClick={() => onSelectProperty(property)}
                >
                  <img
                    src={property.image}
                    alt={property.name}
                    className="w-full h-24 object-cover rounded-lg mb-2"
                  />
                  <p className="font-bold text-sm">{property.name}</p>
                  <div className="flex items-center gap-1">
                    <p className="text-xs text-gray-500">{property.location}</p>
                    {property.verified && (
                      <span className="flex items-center gap-0.5 text-[10px] font-semibold text-primary">
                        <BadgeCheck size={10} />
                        Verified {property.verificationRank && `${property.verificationRank}/5`}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 mt-1">
                    <Star size={10} className="fill-current text-yellow-500" />
                    <span className="text-xs">{property.rating}</span>
                  </div>
                  <p className="font-bold text-sm mt-1">
                    LKR {price.toLocaleString()}
                    <span className="font-normal text-xs text-gray-500">{label}</span>
                  </p>
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {property.privacyBadges.slice(0, 2).map((badge) => (
                      <span
                        key={badge}
                        className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-medium"
                        style={{ background: "hsl(160,40%,90%)", color: "hsl(160,84%,39%)" }}
                      >
                        <Shield size={8} />
                        {badge}
                      </span>
                    ))}
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};

export default PropertyMap;
