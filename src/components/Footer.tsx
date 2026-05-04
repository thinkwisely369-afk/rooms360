import { Link } from "react-router-dom";
import { Facebook, Instagram, Twitter, Mail, Phone, MapPin, Heart } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-card border-t border-border mt-auto pt-16 pb-24 md:pb-12">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12">
        <div className="space-y-4">
          <img src="/Room-360-logo.png" alt="Rooms360" className="h-10 w-auto object-contain" />
          <p className="text-muted-foreground text-sm leading-relaxed">
            Sri Lanka's premier platform for private, discreet, and comfortable short-stays. Experience premium hospitality across the island.
          </p>
          <div className="flex items-center gap-4">
            <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
              <Facebook size={20} />
            </a>
            <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
              <Instagram size={20} />
            </a>
            <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
              <Twitter size={20} />
            </a>
          </div>
        </div>

        <div>
          <h4 className="font-display font-semibold mb-6 flex items-center gap-2">Quick Links</h4>
          <ul className="space-y-4">
            <li><Link to="/" className="text-muted-foreground hover:text-primary transition-colors text-sm">Explore Rooms</Link></li>
            <li><Link to="/register" className="text-muted-foreground hover:text-primary transition-colors text-sm">Register Property</Link></li>
            <li><Link to="/login" className="text-muted-foreground hover:text-primary transition-colors text-sm">Partner Login</Link></li>
            <li><Link to="/about" className="text-muted-foreground hover:text-primary transition-colors text-sm">About Us</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display font-semibold mb-6 flex items-center gap-2">Support</h4>
          <ul className="space-y-4">
            <li><Link to="/contact" className="text-muted-foreground hover:text-primary transition-colors text-sm">Contact Support</Link></li>
            <li><Link to="/terms" className="text-muted-foreground hover:text-primary transition-colors text-sm">Terms of Service</Link></li>
            <li><Link to="/privacy" className="text-muted-foreground hover:text-primary transition-colors text-sm">Privacy Policy</Link></li>
            <li><Link to="/faq" className="text-muted-foreground hover:text-primary transition-colors text-sm">FAQs</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display font-semibold mb-6 flex items-center gap-2">Contact Us</h4>
          <ul className="space-y-4">
            <li className="flex items-start gap-3 text-sm text-muted-foreground">
              <MapPin size={18} className="text-primary shrink-0" />
              <span>Colombo, Sri Lanka</span>
            </li>
            <li className="flex items-center gap-3 text-sm text-muted-foreground">
              <Phone size={18} className="text-primary shrink-0" />
              <span>+94 11 234 5678</span>
            </li>
            <li className="flex items-center gap-3 text-sm text-muted-foreground">
              <Mail size={18} className="text-primary shrink-0" />
              <span>hello@rooms360.lk</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 mt-16 pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-4">
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} Rooms360 Sri Lanka. All rights reserved.
        </p>
        <p className="text-xs text-muted-foreground flex items-center gap-1 italic">
          Designed with <Heart size={12} className="text-red-500 fill-red-500" /> for Sri Lankan travelers.
        </p>
        <div className="flex gap-6">
          <Link to="/privacy" className="text-xs text-muted-foreground hover:text-foreground">Privacy</Link>
          <Link to="/terms" className="text-xs text-muted-foreground hover:text-foreground">Terms</Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
