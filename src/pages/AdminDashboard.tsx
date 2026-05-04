import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shield, CheckCircle, XCircle, Building2, UserCheck,
  RefreshCw, Pencil, Trash2, X, Save, Loader2, Zap, Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";

interface Property {
  id: number;
  name: string;
  address: string;
  city: string;
  district: string;
  description: string | null;
  registration_id: string;
  registration_info: string;
  owner_name: string;
  email: string;
  phone: string;
  status: string;
  plan: string;
  ac_rooms: number;
  non_ac_rooms: number;
  ac_rooms_count: number;
  non_ac_rooms_count: number;
  quality_rating: number;
  created_at: string;
}

type EditForm = Pick<Property, "name" | "address" | "city" | "district" | "description" | "ac_rooms" | "non_ac_rooms" | "quality_rating" | "status">;

const statusColors: Record<string, string> = {
  pending:  "bg-amber-100 text-amber-700",
  approved: "bg-emerald-100 text-emerald-700",
  rejected: "bg-red-100 text-red-600",
};

const AdminDashboard = () => {
  const [pendingProperties, setPendingProperties]     = useState<Property[]>([]);
  const [confirmedProperties, setConfirmedProperties] = useState<Property[]>([]);
  const [loadingPending, setLoadingPending]           = useState(true);
  const [loadingConfirmed, setLoadingConfirmed]       = useState(true);

  // Edit hotel modal
  const [editTarget, setEditTarget] = useState<Property | null>(null);
  const [editForm, setEditForm]     = useState<EditForm | null>(null);
  const [saving, setSaving]         = useState(false);

  const { toast } = useToast();
  const navigate  = useNavigate();
  const apiUrl    = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

  const getHeaders = () => {
    try {
      const u = JSON.parse(localStorage.getItem("user") || "{}");
      return { Authorization: `Bearer ${u.token}`, Accept: "application/json", "Content-Type": "application/json" };
    } catch { return {}; }
  };

  const fetchPending = async () => {
    setLoadingPending(true);
    try {
      const res = await fetch(`${apiUrl}/admin/properties/pending`, { headers: getHeaders() });
      if (!res.ok) throw new Error();
      setPendingProperties(await res.json());
    } catch { toast({ variant: "destructive", title: "Failed to fetch pending properties" }); }
    finally { setLoadingPending(false); }
  };

  const fetchConfirmed = async () => {
    setLoadingConfirmed(true);
    try {
      const res = await fetch(`${apiUrl}/admin/properties`, { headers: getHeaders() });
      if (!res.ok) throw new Error();
      const all: Property[] = await res.json();
      setConfirmedProperties(all.filter(p => p.status === "approved"));
    } catch { toast({ variant: "destructive", title: "Failed to fetch hotels" }); }
    finally { setLoadingConfirmed(false); }
  };

  useEffect(() => {
    try {
      const u = JSON.parse(localStorage.getItem("user") || "{}");
      if (u.role !== "admin") { navigate("/dashboard"); return; }
    } catch { navigate("/login"); return; }
    fetchPending();
    fetchConfirmed();
  }, []);

  // ── Pending actions ──────────────────────────────────────
  const handlePendingAction = async (id: number, action: "approve" | "reject" | "delete") => {
    try {
      const res: Response = action === "delete"
        ? await fetch(`${apiUrl}/admin/properties/${id}`, { method: "DELETE", headers: getHeaders() })
        : await fetch(`${apiUrl}/admin/properties/${id}/${action}`, { method: "POST", headers: getHeaders() });
      if (!res.ok) throw new Error();
      setPendingProperties(prev => prev.filter(p => p.id !== id));
      if (action === "approve") fetchConfirmed();
      toast({ title: action === "approve" ? "Approved" : action === "reject" ? "Rejected" : "Deleted" });
    } catch { toast({ variant: "destructive", title: `Failed to ${action}` }); }
  };

  // ── Edit hotel ───────────────────────────────────────────
  const openEdit = (prop: Property) => {
    setEditTarget(prop);
    setEditForm({
      name: prop.name, address: prop.address,
      city: prop.city ?? "", district: prop.district ?? "",
      description: prop.description ?? "",
      ac_rooms: prop.ac_rooms ?? prop.ac_rooms_count ?? 0,
      non_ac_rooms: prop.non_ac_rooms ?? prop.non_ac_rooms_count ?? 0,
      quality_rating: prop.quality_rating ?? 0,
      status: prop.status,
    });
  };

  const handleSave = async () => {
    if (!editTarget || !editForm) return;
    setSaving(true);
    try {
      const res = await fetch(`${apiUrl}/admin/properties/${editTarget.id}`, {
        method: "PATCH", headers: getHeaders(), body: JSON.stringify(editForm),
      });
      if (!res.ok) throw new Error();
      const updated: Property = await res.json();
      setConfirmedProperties(prev => prev.map(p => p.id === updated.id ? updated : p));
      toast({ title: "Hotel updated" });
      setEditTarget(null);
    } catch { toast({ variant: "destructive", title: "Failed to save" }); }
    finally { setSaving(false); }
  };

  const handleDeleteHotel = async (id: number) => {
    if (!confirm("Permanently delete this hotel?")) return;
    try {
      const res = await fetch(`${apiUrl}/admin/properties/${id}`, { method: "DELETE", headers: getHeaders() });
      if (!res.ok) throw new Error();
      setConfirmedProperties(prev => prev.filter(p => p.id !== id));
      toast({ title: "Hotel deleted" });
    } catch { toast({ variant: "destructive", title: "Failed to delete" }); }
  };

  const handleSetPlan = async (id: number, plan: "basic" | "advanced") => {
    try {
      const res = await fetch(`${apiUrl}/admin/properties/${id}/plan`, {
        method: "PATCH", headers: getHeaders(), body: JSON.stringify({ plan }),
      });
      if (!res.ok) throw new Error();
      setConfirmedProperties(prev => prev.map(p => p.id === id ? { ...p, plan } : p));
      toast({ title: `Plan set to ${plan === "advanced" ? "Advanced" : "Basic"}` });
    } catch { toast({ variant: "destructive", title: "Failed to update plan" }); }
  };

  const fieldEdit = (key: keyof EditForm) => ({
    value: (editForm?.[key] ?? "") as string,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setEditForm(f => f ? { ...f, [key]: e.target.value } : f),
  });

  return (
    <div className="min-h-screen bg-background pb-20 pt-10">
      <div className="max-w-6xl mx-auto px-4 space-y-8">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-primary font-medium">
              <Shield size={18} /><span>Admin Control Center</span>
            </div>
            <h1 className="text-3xl font-display font-bold">Hotel Management</h1>
          </div>
          <Button variant="outline" onClick={() => { fetchPending(); fetchConfirmed(); }} className="gap-2">
            <RefreshCw size={16} /> Refresh
          </Button>
        </div>

        <Tabs defaultValue="pending">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="pending" className="gap-2">
              Pending Approvals
              {pendingProperties.length > 0 && (
                <span className="ml-1 bg-amber-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  {pendingProperties.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="hotels">Confirmed Hotels</TabsTrigger>
          </TabsList>

          {/* ── Pending ── */}
          <TabsContent value="pending" className="mt-6">
            {loadingPending ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1,2].map(i => <div key={i} className="h-64 rounded-2xl bg-muted animate-pulse"/>)}
              </div>
            ) : pendingProperties.length === 0 ? (
              <div className="text-center py-20 glass-card rounded-3xl">
                <UserCheck className="mx-auto text-muted-foreground mb-4" size={48}/>
                <h3 className="text-xl font-medium">No Pending Registrations</h3>
                <p className="text-muted-foreground mt-2">All requests have been processed.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {pendingProperties.map(prop => (
                  <motion.div key={prop.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                    className="glass-card rounded-2xl p-6 flex flex-col justify-between shadow-lg">
                    <div className="space-y-4">
                      <div className="flex justify-between items-start">
                        <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                          <Building2 className="text-primary" size={24}/>
                        </div>
                        <span className="px-3 py-1 bg-amber-100 text-amber-700 text-xs font-bold rounded-full uppercase">{prop.status}</span>
                      </div>
                      <div>
                        <h3 className="text-xl font-bold">{prop.name}</h3>
                        <p className="text-sm text-muted-foreground mt-1">{prop.address}</p>
                      </div>
                      <div className="p-3 bg-muted/30 rounded-lg text-sm space-y-1">
                        <p><span className="font-semibold">Reg Info:</span> {prop.registration_info}</p>
                        <p><span className="font-semibold">Capacity:</span> <span className="text-primary font-bold">{prop.ac_rooms_count} AC</span> / <span className="font-bold">{prop.non_ac_rooms_count} Non-AC</span></p>
                        <p><span className="font-semibold">Submitted:</span> {new Date(prop.created_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-6">
                      <Button className="flex-1 min-w-[100px] gap-2 bg-emerald-600 hover:bg-emerald-700" onClick={() => handlePendingAction(prop.id, "approve")}>
                        <CheckCircle size={16}/> Approve
                      </Button>
                      <Button variant="outline" className="flex-1 min-w-[100px] gap-2 text-amber-600 border-amber-500/20 hover:bg-amber-50" onClick={() => handlePendingAction(prop.id, "reject")}>
                        <XCircle size={16}/> Reject
                      </Button>
                      <Button variant="destructive" className="flex-1 min-w-[100px] gap-2" onClick={() => handlePendingAction(prop.id, "delete")}>
                        <Trash2 size={16}/> Delete
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* ── Confirmed Hotels ── */}
          <TabsContent value="hotels" className="mt-6 space-y-3">
            {loadingConfirmed ? (
              <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-20 rounded-xl bg-muted animate-pulse"/>)}</div>
            ) : confirmedProperties.length === 0 ? (
              <div className="text-center py-20 glass-card rounded-3xl">
                <Building2 className="mx-auto text-muted-foreground mb-4" size={48}/>
                <h3 className="text-xl font-medium">No Confirmed Hotels</h3>
              </div>
            ) : confirmedProperties.map(prop => (
              <motion.div key={prop.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                className="glass-card rounded-xl p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                    <Building2 className="text-primary" size={18}/>
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{prop.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{prop.address}</p>
                    <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                      <span className="font-mono text-xs text-primary font-bold">{prop.registration_id}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${statusColors[prop.status] ?? ""}`}>{prop.status}</span>
                      <span className="text-xs text-muted-foreground">{prop.ac_rooms_count} AC / {prop.non_ac_rooms_count} Non-AC</span>
                      {prop.plan === "advanced"
                        ? <span className="flex items-center gap-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet-100 text-violet-700"><Zap size={9}/> Advanced</span>
                        : <span className="flex items-center gap-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-muted text-muted-foreground"><Lock size={9}/> Basic</span>
                      }
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  {prop.plan === "advanced" ? (
                    <Button size="sm" variant="outline" className="gap-1.5 text-muted-foreground" onClick={() => handleSetPlan(prop.id, "basic")}>
                      <Lock size={13}/> Revoke
                    </Button>
                  ) : (
                    <Button size="sm" variant="outline" className="gap-1.5 text-violet-600 border-violet-400/40 hover:bg-violet-50" onClick={() => handleSetPlan(prop.id, "advanced")}>
                      <Zap size={13}/> Grant Advanced
                    </Button>
                  )}
                  <Button size="sm" variant="outline" className="gap-1.5" onClick={() => openEdit(prop)}>
                    <Pencil size={14}/> Edit
                  </Button>
                  <Button size="sm" variant="destructive" className="gap-1.5" onClick={() => handleDeleteHotel(prop.id)}>
                    <Trash2 size={14}/>
                  </Button>
                </div>
              </motion.div>
            ))}
          </TabsContent>
        </Tabs>
      </div>

      {/* ── Edit Hotel Modal ── */}
      {editTarget && editForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={() => setEditTarget(null)}>
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            className="glass-card rounded-2xl w-full max-w-lg shadow-2xl overflow-y-auto max-h-[90dvh]"
            onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-border">
              <div>
                <h2 className="font-display font-bold text-lg">Edit Hotel</h2>
                <p className="text-xs text-muted-foreground font-mono">{editTarget.registration_id}</p>
              </div>
              <button onClick={() => setEditTarget(null)} className="p-1.5 rounded-full hover:bg-muted"><X size={18}/></button>
            </div>
            <div className="px-6 py-5 space-y-4">
              <div className="space-y-1.5"><Label>Hotel Name</Label><Input {...fieldEdit("name")}/></div>
              <div className="space-y-1.5"><Label>Address</Label><Input {...fieldEdit("address")}/></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5"><Label>City</Label><Input {...fieldEdit("city")}/></div>
                <div className="space-y-1.5"><Label>District</Label><Input {...fieldEdit("district")}/></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5"><Label>AC Rooms</Label><Input type="number" min={0} {...fieldEdit("ac_rooms")}/></div>
                <div className="space-y-1.5"><Label>Non-AC Rooms</Label><Input type="number" min={0} {...fieldEdit("non_ac_rooms")}/></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5"><Label>Quality Rating (0–5)</Label><Input type="number" min={0} max={5} step={0.1} {...fieldEdit("quality_rating")}/></div>
                <div className="space-y-1.5">
                  <Label>Status</Label>
                  <select value={editForm.status} onChange={e => setEditForm(f => f ? { ...f, status: e.target.value } : f)}
                    className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm">
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Description</Label>
                <textarea value={editForm.description ?? ""} rows={3}
                  onChange={e => setEditForm(f => f ? { ...f, description: e.target.value } : f)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"/>
              </div>
            </div>
            <div className="flex gap-2 px-6 pb-6">
              <Button className="flex-1 gap-2" onClick={handleSave} disabled={saving}>
                {saving ? <Loader2 size={15} className="animate-spin"/> : <Save size={15}/>} Save Changes
              </Button>
              <Button variant="outline" onClick={() => setEditTarget(null)}>Cancel</Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
