import { MessageSquare, Check, Sparkles, X, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import axios from "@/api/axios";

interface UpgradePlanOverlayProps {
  onClose?: () => void;
  agentName?: string;
  agentPhone?: string;
}

const UpgradePlanOverlay = ({ onClose }: UpgradePlanOverlayProps) => {
  const { data: agentData } = useQuery({
    queryKey: ['property-affiliate'],
    queryFn: async () => {
      const resp = await axios.get('/property/affiliate');
      return resp.data;
    },
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  const agentName = agentData?.agent_name || "B360 Partner Support";
  const agentPhone = agentData?.agent_phone || "94770000000";
  const whatsappUrl = `https://wa.me/${agentPhone}?text=Hi%20${encodeURIComponent(agentName)},%20I'd%20like%20to%20upgrade%20my%20Rooms360%20account%20to%20the%20Advanced%20Plan.`;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/80 backdrop-blur-md animate-in fade-in duration-300">
      <div className="relative w-full max-w-2xl overflow-hidden glass-card rounded-3xl shadow-2xl border-primary/20 animate-in zoom-in-95 duration-300">
        {/* Decorative Background */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 bg-emerald/10 rounded-full blur-3xl" />
        
        {onClose && (
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 p-2 rounded-full hover:bg-muted transition-colors z-10"
          >
            <X size={20} className="text-muted-foreground" />
          </button>
        )}

        <div className="relative p-8 md:p-12 flex flex-col items-center text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 mb-6">
            <Sparkles className="h-8 w-8 text-primary" />
          </div>
          
          <h2 className="text-3xl font-display font-bold text-foreground mb-3">
            Unlock Advanced Success
          </h2>
          <p className="text-muted-foreground max-w-md mb-10 text-sm md:text-base">
            Your current Basic plan got you started. The Advanced Plan gives you the tools to dominate your local market and automate your growth.
          </p>

          <div className="grid md:grid-cols-2 gap-8 w-full mb-12 text-left">
            {/* Basic Column */}
            <div className="p-6 rounded-2xl bg-muted/30 border border-border/50">
              <div className="flex items-center gap-2 mb-4">
                <div className="h-2 w-2 rounded-full bg-muted-foreground" />
                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Included in Basic</h3>
              </div>
              <ul className="space-y-3">
                {[
                  "Lead Generation",
                  "Directory Listing",
                  "Direct Call Button",
                  "Basic Support"
                ].map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm text-foreground/70">
                    <Check className="h-4 w-4 text-muted-foreground shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>

            {/* Advanced Column */}
            <div className="p-6 rounded-2xl bg-primary/5 border border-primary/20 relative overflow-hidden">
               <div className="absolute top-0 right-0 px-3 py-1 bg-primary text-[10px] font-bold text-primary-foreground rounded-bl-xl uppercase tracking-tighter">
                Highly Recommended
               </div>
              <div className="flex items-center gap-2 mb-4">
                <div className="h-2 w-2 rounded-full bg-primary" />
                <h3 className="text-sm font-semibold uppercase tracking-wider text-primary">Advanced Features</h3>
              </div>
              <ul className="space-y-3">
                {[
                  "Real-time Inventory Calendar",
                  "Automated WhatsApp Invoicing",
                  "Guest CRM & CRM Profiles",
                  "Advanced Revenue Analytics",
                  "Priority B360 Visibility"
                ].map((feature) => (
                  <li key={feature} className="flex items-center gap-3 text-sm font-medium text-foreground">
                    <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="w-full flex flex-col items-center pt-6 border-t border-border/50">
            <p className="text-xs text-muted-foreground mb-4">
              Managed by <span className="text-foreground font-semibold uppercase tracking-tight">{agentName}</span>
            </p>
            <Button 
              size="lg" 
              onClick={() => window.open(whatsappUrl, '_blank')}
              className="w-full sm:w-auto h-14 px-10 rounded-2xl bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all active:scale-95 group font-semibold"
            >
              <MessageSquare className="mr-2 h-5 w-5 group-hover:rotate-12 transition-transform" />
              Contact My Agent to Upgrade
            </Button>
            <p className="mt-4 text-[10px] text-muted-foreground uppercase tracking-widest">
              Available 24/7 for Partner Support
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UpgradePlanOverlay;
