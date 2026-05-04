import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutGrid, FileText, Calendar, CircleDollarSign, Tag,
  CalendarRange, Plus, X, Save, Loader2, BarChart3, Users, Lock,
  UserPlus, Clock, Phone, BedDouble, LogOut, Trash2, CheckCircle2,
  ClipboardList,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import RoomManager from "@/components/RoomManager";
import InvoiceBuilder, { type InvoicePrefill } from "@/components/InvoiceBuilder";
import BookingSummary from "@/components/BookingSummary";
import Meta from "@/components/Meta";
import { useToast } from "@/hooks/use-toast";
import { useBookings, type LiveBooking } from "@/hooks/useBookings";
import { useRooms } from "@/hooks/useRooms";
import { useTables } from "@/hooks/useTables";
import { useServiceTabs } from "@/hooks/useServiceTabs";
import { useFinancials } from "@/hooks/useFinancials";
import TableManager from "@/components/TableManager";
import UpgradePlanOverlay from "@/components/UpgradePlanOverlay";

// Advanced Components
import AdvancedRooms from "@/features/advanced-booking/RoomsPage";
import AdvancedReservations from "@/features/advanced-booking/ReservationsPage";
import AdvancedCalendar from "@/features/advanced-booking/CalendarPage";
import AdvancedAnalytics from "@/features/advanced-booking/AnalyticsPage";
import AdvancedMealPlans from "@/features/advanced-booking/MealPlansPage";
import AdvancedGuests from "@/features/advanced-booking/GuestsPage";

interface PropertyPrice {
  id: number;
  property_id: number;
  price_per_session: number;
  price_per_day: number;
  start_date: string | null;
  end_date: string | null;
  label: string | null;
}

interface PriceForm {
  price_per_session: string;
  price_per_day: string;
  start_date: string;
  end_date: string;
  label: string;
}

const emptyPriceForm = (): PriceForm => ({ price_per_session: "", price_per_day: "", start_date: "", end_date: "", label: "" });
const fmt = (v: number) => `LKR ${v.toLocaleString()}`;


interface BookingForm {
  guestName: string;
  phone: string;
  roomId: string;
  checkInDate: string;
  checkInTime: string;
}
const emptyBookingForm = (): BookingForm => ({
  guestName: "",
  phone: "",
  roomId: "",
  checkInDate: new Date().toISOString().split("T")[0],
  checkInTime: "",
});

const Dashboard = () => {
  const [activeTab, setActiveTab]           = useState("rooms");
  const [showUpgradeOverlay, setShowUpgradeOverlay] = useState(false);
  const [invoicePrefill, setInvoicePrefill] = useState<InvoicePrefill | null>(null);

  const userData = localStorage.getItem("user");
  const user = userData ? JSON.parse(userData) : null;
  const storedPlan = user?.property?.plan as string | undefined;
  // If plan is already in localStorage use it immediately (no flash); otherwise wait for server
  const [isAdvanced, setIsAdvanced] = useState(storedPlan === "advanced");
  const [planLoaded, setPlanLoaded] = useState(!!storedPlan);

  useEffect(() => {
    const fetchPlan = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:8000/api"}/my-property`, { headers: getHeaders() });
        if (res.ok) {
          const prop = await res.json();
          if (prop?.plan) {
            setIsAdvanced(prop.plan === "advanced");
            try {
              const u = JSON.parse(localStorage.getItem("user") || "{}");
              localStorage.setItem("user", JSON.stringify({ ...u, property: { ...u.property, plan: prop.plan } }));
            } catch {}
          }
        }
      } catch {}
      finally { setPlanLoaded(true); }
    };
    fetchPlan();
  }, []);

  const { toast } = useToast();
  const { rooms, addRoom, removeRoom, setRoomStatus, toggleAc, renameRoom } = useRooms();
  const { tables, addTable, removeTable, toggleTable, renameTable } = useTables();
  const { tabs, addItem: addTabItem, removeItem: removeTabItem, clearTab } = useServiceTabs();
  const { entries: finEntries, addEntry: addFinEntry, removeEntry: removeFinEntry } = useFinancials();
  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

  const getHeaders = () => {
    try {
      const u = JSON.parse(localStorage.getItem("user") || "{}");
      return { Authorization: `Bearer ${u.token}`, Accept: "application/json", "Content-Type": "application/json" };
    } catch { return {}; }
  };

  // ── Pricing ────────────────────────────────────────────────
  const [prices, setPrices]               = useState<PropertyPrice[]>([]);
  const [loadingPrices, setLoadingPrices] = useState(false);
  const [priceForm, setPriceForm]         = useState<PriceForm>(emptyPriceForm());
  const [editingPriceId, setEditingPriceId] = useState<number | null>(null);
  const [savingPrice, setSavingPrice]     = useState(false);
  const [showPriceForm, setShowPriceForm] = useState(false);
  const [pricesLoaded, setPricesLoaded]   = useState(false);

  const fetchPrices = async () => {
    setLoadingPrices(true);
    try {
      const res = await fetch(`${apiUrl}/my-property/prices`, { headers: getHeaders() });
      if (!res.ok) throw new Error();
      setPrices(await res.json());
    } catch { toast({ variant: "destructive", title: "Failed to load prices" }); }
    finally { setLoadingPrices(false); setPricesLoaded(true); }
  };

  const openNewPriceForm = () => {
    setEditingPriceId(null);
    setPriceForm(emptyPriceForm());
    setShowPriceForm(true);
  };

  const startEditPrice = (p: PropertyPrice) => {
    setEditingPriceId(p.id);
    setPriceForm({
      price_per_session: String(p.price_per_session),
      price_per_day:     String(p.price_per_day),
      start_date: p.start_date ?? "",
      end_date:   p.end_date   ?? "",
      label:      p.label      ?? "",
    });
    setShowPriceForm(true);
  };

  const resetPriceForm = () => {
    setEditingPriceId(null);
    setPriceForm(emptyPriceForm());
    setShowPriceForm(false);
  };

  const handleSavePrice = async () => {
    setSavingPrice(true);
    const body = {
      price_per_session: parseFloat(priceForm.price_per_session) || 0,
      price_per_day:     parseFloat(priceForm.price_per_day)     || 0,
      start_date: priceForm.start_date || null,
      end_date:   priceForm.end_date   || null,
      label:      priceForm.label      || null,
    };
    try {
      if (editingPriceId) {
        const res = await fetch(`${apiUrl}/my-property/prices/${editingPriceId}`, {
          method: "PATCH", headers: getHeaders(), body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error();
        const updated: PropertyPrice = await res.json();
        setPrices(prev => prev.map(p => p.id === updated.id ? updated : p));
        toast({ title: "Price updated" });
      } else {
        const res = await fetch(`${apiUrl}/my-property/prices`, {
          method: "POST", headers: getHeaders(), body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error();
        const created: PropertyPrice = await res.json();
        setPrices(prev => {
          const without = prev.filter(p => !(p.start_date === null && created.start_date === null));
          return [...without, created].sort((a, b) => {
            if (!a.start_date) return -1;
            if (!b.start_date) return 1;
            return a.start_date.localeCompare(b.start_date);
          });
        });
        toast({ title: "Price added" });
      }
      resetPriceForm();
    } catch { toast({ variant: "destructive", title: "Failed to save price" }); }
    finally { setSavingPrice(false); }
  };

  const handleDeletePrice = async (priceId: number) => {
    try {
      const res = await fetch(`${apiUrl}/my-property/prices/${priceId}`, {
        method: "DELETE", headers: getHeaders(),
      });
      if (!res.ok) throw new Error();
      setPrices(prev => prev.filter(p => p.id !== priceId));
      toast({ title: "Price removed" });
    } catch { toast({ variant: "destructive", title: "Failed to remove price" }); }
  };

  const normalPrice     = prices.find(p => p.start_date === null);
  const scheduledPrices = prices.filter(p => p.start_date !== null);

  // ── Bookings ───────────────────────────────────────────────
  const { bookings, addBooking, checkout, deleteBooking } = useBookings();
  const [showAddBooking, setShowAddBooking] = useState(false);
  const [bookingForm, setBookingForm]       = useState<BookingForm>(emptyBookingForm());
  const [availableRooms, setAvailableRooms] = useState<{ id: string; name: string }[]>([]);

  const openAddBooking = () => {
    setAvailableRooms(rooms.map(r => ({ id: r.id, name: r.name })));
    setBookingForm(emptyBookingForm());
    setShowAddBooking(true);
  };

  const handleDeleteBooking = (b: LiveBooking) => {
    if (b.status === "active") {
      setRoomStatus(b.roomId, "available");
      clearTab(b.roomId);
    }
    deleteBooking(b.id);
  };

  const handleAddBooking = () => {
    if (!bookingForm.guestName.trim()) { toast({ variant: "destructive", title: "Guest name is required" }); return; }
    if (!bookingForm.roomId)           { toast({ variant: "destructive", title: "Please select a room" }); return; }
    if (!bookingForm.checkInTime)      { toast({ variant: "destructive", title: "Check-in time is required" }); return; }
    const alreadyBooked = bookings.some(b => b.roomId === bookingForm.roomId && b.status === "active");
    if (alreadyBooked) { toast({ variant: "destructive", title: "This room already has an active booking" }); return; }
    const room = availableRooms.find(r => r.id === bookingForm.roomId);
    addBooking({
      guestName:   bookingForm.guestName.trim(),
      phone:       bookingForm.phone.trim(),
      roomId:      bookingForm.roomId,
      roomName:    room?.name ?? bookingForm.roomId,
      checkInDate: bookingForm.checkInDate,
      checkInTime: bookingForm.checkInTime,
    });
    setRoomStatus(bookingForm.roomId, "occupied");
    setShowAddBooking(false);
    toast({ title: "Booking added" });
  };

  const handleCheckout = (booking: LiveBooking) => {
    checkout(booking.id);
    setRoomStatus(booking.roomId, "available");
    const items = tabs[booking.roomId] || [];
    const tabTotal = items.reduce((s, i) => s + i.qty * i.unitPrice, 0);
    if (tabTotal > 0) {
      addFinEntry({
        date: new Date().toISOString().split("T")[0],
        description: `${booking.guestName} — ${booking.roomName}`,
        category: "Room Booking",
        amount: tabTotal,
        type: "income",
      });
    }
    setInvoicePrefill({
      guestName: booking.guestName,
      guestPhone: booking.phone,
      roomName: booking.roomName,
      prefilledMeals: items.filter(i => i.category === "meal").map(({ description, qty, unitPrice }) => ({ description, qty, unitPrice })),
      prefilledOther: items.filter(i => i.category === "other").map(({ description, qty, unitPrice }) => ({ description, qty, unitPrice })),
    });
    clearTab(booking.roomId);
    setActiveTab("invoice");
    toast({ title: "Switched to Invoice — charges pre-filled from running tab." });
  };

  const handleTableBill = (tableId: string) => {
    const table = tables.find(t => t.id === tableId);
    if (!table) return;
    const items = tabs[tableId] || [];
    const tabTotal = items.reduce((s, i) => s + i.qty * i.unitPrice, 0);
    if (tabTotal > 0) {
      addFinEntry({
        date: new Date().toISOString().split("T")[0],
        description: `Tab — ${table.name}`,
        category: "Restaurant",
        amount: tabTotal,
        type: "income",
      });
    }
    setInvoicePrefill({
      guestName: "",
      guestPhone: "",
      roomName: table.name,
      prefilledMeals: items.filter(i => i.category === "meal").map(({ description, qty, unitPrice }) => ({ description, qty, unitPrice })),
      prefilledOther: items.filter(i => i.category === "other").map(({ description, qty, unitPrice }) => ({ description, qty, unitPrice })),
    });
    toggleTable(tableId);
    clearTab(tableId);
    setActiveTab("invoice");
    toast({ title: `${table.name} closed — invoice pre-filled.` });
  };

  const handleRemoveRoom = (id: string) => {
    clearTab(id);
    removeRoom(id);
  };

  const handleRemoveTable = (id: string) => {
    clearTab(id);
    removeTable(id);
  };

  const activeBookings    = bookings.filter(b => b.status === "active");
  const completedBookings = bookings.filter(b => b.status === "checked-out");

  return (
    <div className="min-h-screen pb-24 md:pb-8">
      <Meta
        title="Partner Dashboard"
        description="Manage your Rooms360 properties, bookings, and invoices."
        url="https://rooms360.lk/dashboard"
        robots="noindex, nofollow"
      />
      <div className="px-4 pt-6 md:pt-10 max-w-5xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display font-bold text-2xl md:text-3xl text-foreground">Partner Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage rooms, invoices, and bookings</p>
        </motion.div>

        {!planLoaded && (
          <div className="flex items-center justify-center py-20">
            <Loader2 size={28} className="animate-spin text-muted-foreground" />
          </div>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className={`w-full ${!planLoaded ? "hidden" : ""}`}>
          <TabsList className="grid w-full grid-cols-5 md:grid-cols-8">
            <TabsTrigger value="rooms" className="gap-1.5">
              <LayoutGrid size={14} /> <span className="hidden sm:inline">Rooms</span>
            </TabsTrigger>
            <TabsTrigger value="bookings" className="gap-1.5">
              <Calendar size={14} />
              <span className="hidden sm:inline">Bookings</span>
              {activeBookings.length > 0 && (
                <span className="ml-0.5 bg-primary text-primary-foreground text-[9px] font-bold px-1.5 py-0.5 rounded-full">{activeBookings.length}</span>
              )}
            </TabsTrigger>
            <TabsTrigger value="invoice" className="gap-1.5">
              <FileText size={14} /> <span className="hidden sm:inline">Invoice</span>
            </TabsTrigger>
            <TabsTrigger value="pricing" className="gap-1.5" onClick={() => { if (!pricesLoaded) fetchPrices(); }}>
              <CircleDollarSign size={14} /> <span className="hidden sm:inline">Pricing</span>
            </TabsTrigger>
            <TabsTrigger value="reports" className="gap-1.5">
              <ClipboardList size={14} /> <span className="hidden sm:inline">Reports</span>
            </TabsTrigger>

            <TabsTrigger value="calendar" className="gap-1.5"
              onClick={(e) => { if (!isAdvanced) { e.preventDefault(); setShowUpgradeOverlay(true); } }}>
              <Calendar size={14} />
              <span className="hidden sm:inline">Timeline</span>
              {!isAdvanced && <Lock size={10} className="text-muted-foreground ml-1" />}
            </TabsTrigger>
            <TabsTrigger value="analytics" className="gap-1.5"
              onClick={(e) => { if (!isAdvanced) { e.preventDefault(); setShowUpgradeOverlay(true); } }}>
              <BarChart3 size={14} />
              <span className="hidden sm:inline">Stats</span>
              {!isAdvanced && <Lock size={10} className="text-muted-foreground ml-1" />}
            </TabsTrigger>
            <TabsTrigger value="guests" className="gap-1.5"
              onClick={(e) => { if (!isAdvanced) { e.preventDefault(); setShowUpgradeOverlay(true); } }}>
              <Users size={14} />
              <span className="hidden sm:inline">CRM</span>
              {!isAdvanced && <Lock size={10} className="text-muted-foreground ml-1" />}
            </TabsTrigger>
          </TabsList>

          {/* ── Rooms ── */}
          <TabsContent value="rooms" className="mt-6">
            {isAdvanced ? <AdvancedRooms /> : (
              <section className="space-y-6">
                <div className="space-y-3">
                  <div>
                    <h2 className="font-display font-semibold text-lg text-foreground">Rooms</h2>
                    <p className="text-xs text-muted-foreground">Rooms are marked occupied automatically when a booking is confirmed.</p>
                  </div>
                  <RoomManager
                    rooms={rooms}
                    addRoom={addRoom}
                    removeRoom={handleRemoveRoom}
                    toggleAc={toggleAc}
                    renameRoom={renameRoom}
                    tabs={tabs}
                    onAddTabItem={addTabItem}
                    onRemoveTabItem={removeTabItem}
                  />
                </div>
                <div className="border-t border-border pt-5 space-y-3">
                  <div>
                    <h2 className="font-display font-semibold text-lg text-foreground">Tables</h2>
                    <p className="text-xs text-muted-foreground">Tap a table card to toggle occupied / available.</p>
                  </div>
                  <TableManager
                    tables={tables}
                    addTable={addTable}
                    removeTable={handleRemoveTable}
                    toggleTable={toggleTable}
                    renameTable={renameTable}
                    tabs={tabs}
                    onAddTabItem={addTabItem}
                    onRemoveTabItem={removeTabItem}
                    onBill={handleTableBill}
                  />
                </div>
              </section>
            )}
          </TabsContent>

          {/* ── Bookings ── */}
          <TabsContent value="bookings" className="mt-6">
            {isAdvanced ? <AdvancedReservations /> : (
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-display font-semibold text-lg text-foreground">Bookings</h2>
                    <p className="text-xs text-muted-foreground">Track check-ins and check guests out to invoice.</p>
                  </div>
                  <Button size="sm" className="gap-1.5" onClick={openAddBooking}>
                    <UserPlus size={14} /> Add Booking
                  </Button>
                </div>

                {/* Add Booking Form */}
                <AnimatePresence>
                  {showAddBooking && (
                    <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                      className="border border-primary/20 rounded-xl p-5 bg-card space-y-4 shadow-sm">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold flex items-center gap-2"><UserPlus size={15} /> New Booking</h4>
                        <button onClick={() => setShowAddBooking(false)}><X size={16} className="text-muted-foreground" /></button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                          <Label className="text-xs">Guest Name</Label>
                          <div className="relative">
                            <Users size={14} className="absolute left-3 top-2.5 text-muted-foreground" />
                            <Input placeholder="e.g. Alex" className="pl-8"
                              value={bookingForm.guestName}
                              onChange={e => setBookingForm(f => ({ ...f, guestName: e.target.value }))} />
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs">Phone Number</Label>
                          <div className="relative">
                            <Phone size={14} className="absolute left-3 top-2.5 text-muted-foreground" />
                            <Input placeholder="+94 77 123 4567" className="pl-8"
                              value={bookingForm.phone}
                              onChange={e => setBookingForm(f => ({ ...f, phone: e.target.value }))} />
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs">Room</Label>
                          <div className="relative">
                            <BedDouble size={14} className="absolute left-3 top-2.5 text-muted-foreground" />
                            <select
                              value={bookingForm.roomId}
                              onChange={e => setBookingForm(f => ({ ...f, roomId: e.target.value }))}
                              className="w-full h-10 pl-8 pr-3 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                            >
                              <option value="">Select room…</option>
                              {availableRooms.map(r => (
                                <option key={r.id} value={r.id}>{r.name}</option>
                              ))}
                              {availableRooms.length === 0 && <option disabled>No rooms added yet</option>}
                            </select>
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs">Check-in Date</Label>
                          <Input type="date"
                            value={bookingForm.checkInDate}
                            onChange={e => setBookingForm(f => ({ ...f, checkInDate: e.target.value }))} />
                        </div>
                        <div className="space-y-1.5 sm:col-span-2">
                          <Label className="text-xs">Check-in Time</Label>
                          <div className="relative">
                            <Clock size={14} className="absolute left-3 top-2.5 text-muted-foreground" />
                            <Input type="time" className="pl-8"
                              value={bookingForm.checkInTime}
                              onChange={e => setBookingForm(f => ({ ...f, checkInTime: e.target.value }))} />
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" className="flex-1 gap-1.5" onClick={handleAddBooking}>
                          <CheckCircle2 size={14} /> Confirm Booking
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => setShowAddBooking(false)}>Cancel</Button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Active Bookings */}
                {activeBookings.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide px-1">
                      Active · {activeBookings.length}
                    </p>
                    {activeBookings.map(b => (
                      <motion.div key={b.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                        className="glass-card rounded-xl p-4 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                            <BedDouble size={16} className="text-primary" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-sm truncate">{b.guestName}</p>
                            <p className="text-xs text-muted-foreground truncate">{b.roomName}</p>
                            <p className="text-xs text-muted-foreground">
                              {b.checkInDate} · {b.checkInTime}
                              {b.phone && <span className="ml-2">{b.phone}</span>}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <Button size="sm" variant="outline" className="gap-1.5 text-emerald-600 border-emerald-500/30 hover:bg-emerald-50"
                            onClick={() => handleCheckout(b)}>
                            <LogOut size={13} /> Checkout
                          </Button>
                          <button onClick={() => handleDeleteBooking(b)} className="p-1.5 text-muted-foreground hover:text-destructive">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}

                {/* Completed Bookings */}
                {completedBookings.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide px-1">
                      Checked Out · {completedBookings.length}
                    </p>
                    {completedBookings.map(b => (
                      <div key={b.id} className="rounded-xl p-4 flex items-center justify-between gap-3 bg-muted/30 border border-border">
                        <div className="flex items-center gap-3 min-w-0">
                          <CheckCircle2 size={16} className="text-muted-foreground shrink-0" />
                          <div className="min-w-0">
                            <p className="text-sm text-muted-foreground truncate">{b.guestName} · {b.roomName}</p>
                            <p className="text-xs text-muted-foreground">{b.checkInDate} · {b.checkInTime}</p>
                          </div>
                        </div>
                        <button onClick={() => handleDeleteBooking(b)} className="p-1.5 text-muted-foreground hover:text-destructive shrink-0">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {bookings.length === 0 && !showAddBooking && (
                  <div className="text-center py-14 glass-card rounded-2xl">
                    <Calendar className="mx-auto text-muted-foreground mb-3" size={36} />
                    <p className="font-medium text-foreground">No bookings yet</p>
                    <p className="text-xs text-muted-foreground mt-1">Add a booking when a guest checks in.</p>
                  </div>
                )}
              </section>
            )}
          </TabsContent>

          {/* ── Invoice ── */}
          <TabsContent value="invoice" className="mt-6">
            <section className="space-y-3">
              <div>
                <h2 className="font-display font-semibold text-lg text-foreground">Create Invoice</h2>
                <p className="text-xs text-muted-foreground">
                  Build, download, and send invoices to your guests via WhatsApp.
                </p>
              </div>
              <InvoiceBuilder
                prefill={invoicePrefill}
                onPrefillApplied={() => setInvoicePrefill(null)}
                occupiedRooms={rooms.filter(r => r.status === "occupied").map(r => ({ id: r.id, name: r.name, tabItems: tabs[r.id] || [] }))}
                occupiedTables={tables.filter(t => t.status === "occupied").map(t => ({ id: t.id, name: t.name, tabItems: tabs[t.id] || [] }))}
              />
            </section>
          </TabsContent>

          {/* ── Pricing ── */}
          <TabsContent value="pricing" className="mt-6">
            <section className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display font-semibold text-lg text-foreground flex items-center gap-2">
                    <CircleDollarSign size={18} className="text-primary" /> Room Pricing
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Set a normal price that applies every day, plus scheduled overrides for specific dates.
                  </p>
                </div>
                <Button size="sm" variant="outline" className="gap-1.5" onClick={openNewPriceForm}>
                  <Plus size={14} /> Add Price
                </Button>
              </div>

              {loadingPrices ? (
                <div className="space-y-3">
                  <div className="h-20 rounded-xl bg-muted animate-pulse" />
                  <div className="h-16 rounded-xl bg-muted animate-pulse" />
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="p-4 rounded-xl bg-muted/40 border border-border space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                        <Tag size={12} /> Normal Price
                        <span className="text-[10px] font-normal normal-case">(applies every day by default)</span>
                      </span>
                      {normalPrice && (
                        <div className="flex gap-3">
                          <button className="text-xs text-primary hover:underline" onClick={() => startEditPrice(normalPrice)}>Edit</button>
                          <button className="text-xs text-destructive hover:underline" onClick={() => handleDeletePrice(normalPrice.id)}>Remove</button>
                        </div>
                      )}
                    </div>
                    {normalPrice ? (
                      <div className="flex gap-6 text-sm">
                        <span><span className="text-muted-foreground">Per Session:</span> <strong>{fmt(normalPrice.price_per_session)}</strong></span>
                        <span><span className="text-muted-foreground">Per Day:</span> <strong>{fmt(normalPrice.price_per_day)}</strong></span>
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground italic">
                        No normal price set.{" "}
                        <button className="text-primary hover:underline" onClick={openNewPriceForm}>Add one</button>
                      </p>
                    )}
                  </div>

                  {scheduledPrices.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5 px-1">
                        <CalendarRange size={12} /> Scheduled Overrides
                      </p>
                      {scheduledPrices.map(sp => (
                        <div key={sp.id} className="flex items-center justify-between gap-3 p-4 rounded-xl bg-primary/5 border border-primary/15">
                          <div className="min-w-0">
                            {sp.label && <p className="font-semibold text-sm text-foreground truncate">{sp.label}</p>}
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {sp.start_date}{sp.end_date && sp.end_date !== sp.start_date ? ` → ${sp.end_date}` : ""}
                            </p>
                            <div className="flex gap-4 text-sm mt-1">
                              <span><span className="text-muted-foreground">/session:</span> <strong>{fmt(sp.price_per_session)}</strong></span>
                              <span><span className="text-muted-foreground">/day:</span> <strong>{fmt(sp.price_per_day)}</strong></span>
                            </div>
                          </div>
                          <div className="flex gap-3 shrink-0">
                            <button className="text-xs text-primary hover:underline" onClick={() => startEditPrice(sp)}>Edit</button>
                            <button className="text-xs text-destructive hover:underline" onClick={() => handleDeletePrice(sp.id)}>Remove</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {!loadingPrices && scheduledPrices.length === 0 && pricesLoaded && (
                    <p className="text-xs text-muted-foreground italic px-1">
                      No scheduled prices yet. Normal price will apply every day.
                    </p>
                  )}
                </div>
              )}

              <AnimatePresence>
                {showPriceForm && (
                  <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                    className="border border-primary/20 rounded-xl p-5 bg-card space-y-4 shadow-sm">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold">{editingPriceId ? "Edit Price" : "Add Price"}</h4>
                      <button onClick={resetPriceForm}><X size={16} className="text-muted-foreground" /></button>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Label <span className="text-muted-foreground">(optional)</span></Label>
                      <Input placeholder="e.g. Long Weekend" value={priceForm.label}
                        onChange={e => setPriceForm(f => ({ ...f, label: e.target.value }))} />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label className="text-xs">Start Date <span className="text-muted-foreground">(empty = normal price)</span></Label>
                        <Input type="date" value={priceForm.start_date}
                          onChange={e => setPriceForm(f => ({ ...f, start_date: e.target.value }))} />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs">End Date <span className="text-muted-foreground">(empty = single day)</span></Label>
                        <Input type="date" value={priceForm.end_date}
                          onChange={e => setPriceForm(f => ({ ...f, end_date: e.target.value }))} />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label className="text-xs">Price Per Session (LKR)</Label>
                        <Input type="number" min={0} placeholder="e.g. 2500" value={priceForm.price_per_session}
                          onChange={e => setPriceForm(f => ({ ...f, price_per_session: e.target.value }))} />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs">Price Per Day (LKR)</Label>
                        <Input type="number" min={0} placeholder="e.g. 12000" value={priceForm.price_per_day}
                          onChange={e => setPriceForm(f => ({ ...f, price_per_day: e.target.value }))} />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" className="gap-1.5 flex-1" onClick={handleSavePrice} disabled={savingPrice}>
                        {savingPrice ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
                        {editingPriceId ? "Update Price" : "Add Price"}
                      </Button>
                      <Button size="sm" variant="outline" onClick={resetPriceForm}>Cancel</Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </section>
          </TabsContent>

          {/* ── Reports ── */}
          <TabsContent value="reports" className="mt-6">
            <section className="space-y-4">
              <div>
                <h2 className="font-display font-semibold text-lg text-foreground">Booking Reports</h2>
                <p className="text-xs text-muted-foreground">View check-in summaries by day, week, month, or a custom date range.</p>
              </div>
              <BookingSummary
                bookings={bookings}
                entries={finEntries}
                onAddEntry={addFinEntry}
                onRemoveEntry={removeFinEntry}
              />
            </section>
          </TabsContent>

          {isAdvanced && (
            <>
              <TabsContent value="calendar" className="mt-6"><AdvancedCalendar /></TabsContent>
              <TabsContent value="analytics" className="mt-6"><AdvancedAnalytics /></TabsContent>
              <TabsContent value="guests" className="mt-6"><AdvancedGuests /></TabsContent>
              <TabsContent value="mealplans" className="mt-6"><AdvancedMealPlans /></TabsContent>
            </>
          )}
        </Tabs>

        {showUpgradeOverlay && (
          <UpgradePlanOverlay onClose={() => setShowUpgradeOverlay(false)} />
        )}
      </div>
    </div>
  );
};

export default Dashboard;
