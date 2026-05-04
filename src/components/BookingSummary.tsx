import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CalendarDays, BedDouble, Users, LogOut, Clock, ChevronRight,
  TrendingUp, TrendingDown, Wallet, Plus, X, Trash2,
} from "lucide-react";
import type { LiveBooking } from "@/hooks/useBookings";
import type { FinancialEntry } from "@/hooks/useFinancials";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Period = "today" | "week" | "month" | "custom";

interface Props {
  bookings: LiveBooking[];
  entries: FinancialEntry[];
  onAddEntry: (entry: Omit<FinancialEntry, "id">) => void;
  onRemoveEntry: (id: string) => void;
}

function toDate(s: string) {
  return new Date(s + "T00:00:00");
}

function fmt(d: Date) {
  return d.toISOString().split("T")[0];
}

function startOfWeek(d: Date) {
  const copy = new Date(d);
  copy.setDate(d.getDate() - d.getDay());
  return copy;
}

function startOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

const periodLabel: Record<Period, string> = {
  today: "Today",
  week: "This Week",
  month: "This Month",
  custom: "Custom Range",
};

const EXPENSE_CATS = ["Food & Beverage", "Maintenance", "Utilities", "Staff", "Supplies", "Transport", "Other"];
const INCOME_CATS  = ["Room Booking", "Restaurant", "Other"];

interface EntryForm {
  date: string;
  description: string;
  category: string;
  amount: string;
  type: "expense" | "income";
}

const emptyForm = (today: string): EntryForm => ({
  date: today,
  description: "",
  category: "Other",
  amount: "",
  type: "expense",
});

const BookingSummary = ({ bookings, entries, onAddEntry, onRemoveEntry }: Props) => {
  const [period, setPeriod]         = useState<Period>("today");
  const [customStart, setCustomStart] = useState(fmt(new Date()));
  const [customEnd, setCustomEnd]     = useState(fmt(new Date()));
  const [showForm, setShowForm]       = useState(false);

  const today = fmt(new Date());
  const [form, setForm] = useState<EntryForm>(() => emptyForm(today));

  const { start, end } = useMemo(() => {
    const now = new Date();
    if (period === "today")  return { start: today, end: today };
    if (period === "week")   return { start: fmt(startOfWeek(now)), end: today };
    if (period === "month")  return { start: fmt(startOfMonth(now)), end: today };
    return { start: customStart, end: customEnd };
  }, [period, customStart, customEnd, today]);

  const filteredBookings = useMemo(() =>
    bookings
      .filter(b => b.checkInDate >= start && b.checkInDate <= end)
      .sort((a, b) => b.checkInDate.localeCompare(a.checkInDate) || b.checkInTime.localeCompare(a.checkInTime)),
  [bookings, start, end]);

  const filteredEntries = useMemo(() =>
    entries.filter(e => e.date >= start && e.date <= end),
  [entries, start, end]);

  const active      = filteredBookings.filter(b => b.status === "active");
  const checkedOut  = filteredBookings.filter(b => b.status === "checked-out");
  const uniqueRooms = new Set(filteredBookings.map(b => b.roomId)).size;

  const totalIncome   = filteredEntries.filter(e => e.type === "income").reduce((s, e) => s + e.amount, 0);
  const totalExpenses = filteredEntries.filter(e => e.type === "expense").reduce((s, e) => s + e.amount, 0);
  const netProfit     = totalIncome - totalExpenses;

  // Collect all dates that have bookings or financial entries
  const allDates = useMemo(() => {
    const set = new Set<string>();
    filteredBookings.forEach(b => set.add(b.checkInDate));
    filteredEntries.forEach(e => set.add(e.date));
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [filteredBookings, filteredEntries]);

  const fmtDate = (s: string) =>
    toDate(s).toLocaleDateString("en-LK", { weekday: "short", day: "numeric", month: "short" });

  const fmtMoney = (n: number) =>
    `LKR ${Math.abs(n).toLocaleString()}`;

  const handleAddEntry = () => {
    if (!form.description.trim()) return;
    const amount = parseFloat(form.amount);
    if (!amount || amount <= 0) return;
    onAddEntry({
      date: form.date,
      description: form.description.trim(),
      category: form.category,
      amount,
      type: form.type,
    });
    setForm(emptyForm(today));
    setShowForm(false);
  };

  return (
    <div className="space-y-5">
      {/* Period selector */}
      <div className="flex flex-wrap gap-2">
        {(["today", "week", "month", "custom"] as Period[]).map(p => (
          <button key={p} onClick={() => setPeriod(p)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
              period === p
                ? "bg-primary text-primary-foreground border-primary"
                : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"
            }`}>
            {periodLabel[p]}
          </button>
        ))}
      </div>

      {/* Custom date inputs */}
      {period === "custom" && (
        <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 flex-wrap">
          <input type="date" value={customStart} onChange={e => setCustomStart(e.target.value)}
            className="h-9 rounded-lg border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
          <ChevronRight size={14} className="text-muted-foreground shrink-0" />
          <input type="date" value={customEnd} onChange={e => setCustomEnd(e.target.value)}
            min={customStart}
            className="h-9 rounded-lg border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
        </motion.div>
      )}

      {/* Period label */}
      <p className="text-xs text-muted-foreground">
        {period === "custom"
          ? `${fmtDate(customStart)} → ${fmtDate(customEnd)}`
          : period === "today"
          ? fmtDate(today)
          : period === "week"
          ? `${fmtDate(start)} → ${fmtDate(end)}`
          : toDate(start).toLocaleDateString("en-LK", { month: "long", year: "numeric" })
        }
      </p>

      {/* Booking stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total Check-ins", value: filteredBookings.length, icon: CalendarDays, color: "text-primary bg-primary/10" },
          { label: "Active Guests",   value: active.length,           icon: Users,        color: "text-emerald-600 bg-emerald-100" },
          { label: "Checked Out",     value: checkedOut.length,       icon: LogOut,       color: "text-muted-foreground bg-muted/40" },
          { label: "Rooms Used",      value: uniqueRooms,             icon: BedDouble,    color: "text-violet-600 bg-violet-100" },
        ].map(({ label, value, icon: Icon, color }) => (
          <motion.div key={label} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
            className="glass-card rounded-xl p-4 space-y-2">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}>
              <Icon size={15} />
            </div>
            <p className="text-2xl font-display font-bold text-foreground">{value}</p>
            <p className="text-xs text-muted-foreground">{label}</p>
          </motion.div>
        ))}
      </div>

      {/* Financial summary */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Financial Summary</p>
          <button
            onClick={() => { setShowForm(v => !v); if (!showForm) setForm(emptyForm(today)); }}
            className="flex items-center gap-1 text-xs font-medium text-primary hover:text-primary/80 transition-colors">
            {showForm ? <><X size={12} /> Cancel</> : <><Plus size={12} /> Log Entry</>}
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Income",   value: totalIncome,   icon: TrendingUp,   color: "text-emerald-600 bg-emerald-100", sign: "+" },
            { label: "Expenses", value: totalExpenses, icon: TrendingDown, color: "text-red-500 bg-red-100",         sign: "-" },
            { label: "Net",      value: netProfit,     icon: Wallet,       color: netProfit >= 0 ? "text-primary bg-primary/10" : "text-red-500 bg-red-100", sign: netProfit >= 0 ? "+" : "-" },
          ].map(({ label, value, icon: Icon, color, sign }) => (
            <motion.div key={label} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
              className="glass-card rounded-xl p-4 space-y-2">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}>
                <Icon size={15} />
              </div>
              <p className={`text-lg font-display font-bold ${label === "Net" ? (netProfit >= 0 ? "text-primary" : "text-red-500") : "text-foreground"}`}>
                {label === "Net" && netProfit < 0 ? "-" : ""}{fmtMoney(value)}
              </p>
              <p className="text-xs text-muted-foreground">{label}</p>
            </motion.div>
          ))}
        </div>

        {/* Log Entry Form */}
        <AnimatePresence>
          {showForm && (
            <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
              className="border border-primary/20 rounded-xl p-4 bg-card space-y-3 shadow-sm">
              <div className="flex gap-2">
                {(["expense", "income"] as const).map(t => (
                  <button key={t} onClick={() => setForm(f => ({ ...f, type: t, category: t === "expense" ? "Other" : "Room Booking" }))}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border transition-colors capitalize ${
                      form.type === t
                        ? t === "expense"
                          ? "bg-red-500 text-white border-red-500"
                          : "bg-emerald-600 text-white border-emerald-600"
                        : "border-border text-muted-foreground hover:border-primary/40"
                    }`}>
                    {t === "expense" ? "Expense" : "Income"}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Date</Label>
                  <Input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Category</Label>
                  <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                    className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                    {(form.type === "expense" ? EXPENSE_CATS : INCOME_CATS).map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5 col-span-2">
                  <Label className="text-xs">Description</Label>
                  <Input placeholder="e.g. Vegetables for kitchen" value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
                </div>
                <div className="space-y-1.5 col-span-2">
                  <Label className="text-xs">Amount (LKR)</Label>
                  <Input type="number" min={0} placeholder="e.g. 3500" value={form.amount}
                    onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} />
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" className={`flex-1 ${form.type === "expense" ? "bg-red-500 hover:bg-red-600" : "bg-emerald-600 hover:bg-emerald-700"}`}
                  onClick={handleAddEntry}>
                  Save {form.type === "expense" ? "Expense" : "Income"}
                </Button>
                <Button size="sm" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Combined date-grouped list */}
      {allDates.length === 0 ? (
        <div className="text-center py-14 glass-card rounded-2xl">
          <CalendarDays className="mx-auto text-muted-foreground mb-3" size={34} />
          <p className="font-medium text-foreground">No records in this period</p>
        </div>
      ) : (
        <div className="space-y-4">
          {allDates.map(date => {
            const dayBookings = filteredBookings.filter(b => b.checkInDate === date);
            const dayEntries  = filteredEntries.filter(e => e.date === date);
            const dayIncome   = dayEntries.filter(e => e.type === "income").reduce((s, e) => s + e.amount, 0);
            const dayExpenses = dayEntries.filter(e => e.type === "expense").reduce((s, e) => s + e.amount, 0);
            return (
              <div key={date} className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    {fmtDate(date)}
                    {dayBookings.length > 0 && (
                      <span className="ml-2 font-normal normal-case">{dayBookings.length} booking{dayBookings.length > 1 ? "s" : ""}</span>
                    )}
                  </p>
                  {(dayIncome > 0 || dayExpenses > 0) && (
                    <span className="text-[10px] text-muted-foreground">
                      {dayIncome > 0 && <span className="text-emerald-600 mr-2">+{fmtMoney(dayIncome)}</span>}
                      {dayExpenses > 0 && <span className="text-red-500">-{fmtMoney(dayExpenses)}</span>}
                    </span>
                  )}
                </div>

                {/* Booking rows */}
                {dayBookings.map(b => (
                  <div key={b.id}
                    className={`rounded-xl p-3 flex items-center gap-3 border ${
                      b.status === "active" ? "bg-card border-border" : "bg-muted/30 border-border/50"
                    }`}>
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      b.status === "active" ? "bg-primary/10" : "bg-muted"
                    }`}>
                      <BedDouble size={14} className={b.status === "active" ? "text-primary" : "text-muted-foreground"} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-semibold truncate ${b.status !== "active" && "text-muted-foreground"}`}>
                        {b.guestName}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {b.roomName}
                        {b.phone && <span className="ml-2">{b.phone}</span>}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        b.status === "active" ? "bg-emerald-100 text-emerald-600" : "bg-muted text-muted-foreground"
                      }`}>
                        {b.status === "active" ? "Active" : "Checked Out"}
                      </span>
                      <p className="text-[10px] text-muted-foreground mt-1 flex items-center justify-end gap-0.5">
                        <Clock size={9} />{b.checkInTime}
                      </p>
                    </div>
                  </div>
                ))}

                {/* Financial entry rows */}
                {dayEntries.map(e => (
                  <div key={e.id}
                    className={`rounded-xl p-3 flex items-center gap-3 border ${
                      e.type === "income" ? "bg-emerald-50/50 border-emerald-200/50 dark:bg-emerald-900/10 dark:border-emerald-800/30"
                                          : "bg-red-50/50 border-red-200/50 dark:bg-red-900/10 dark:border-red-800/30"
                    }`}>
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      e.type === "income" ? "bg-emerald-100 dark:bg-emerald-800/30" : "bg-red-100 dark:bg-red-800/30"
                    }`}>
                      {e.type === "income"
                        ? <TrendingUp size={14} className="text-emerald-600" />
                        : <TrendingDown size={14} className="text-red-500" />
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate text-foreground">{e.description}</p>
                      <p className="text-xs text-muted-foreground">{e.category}</p>
                    </div>
                    <div className="shrink-0 flex items-center gap-2">
                      <span className={`text-sm font-bold ${e.type === "income" ? "text-emerald-600" : "text-red-500"}`}>
                        {e.type === "income" ? "+" : "-"}{fmtMoney(e.amount)}
                      </span>
                      <button onClick={() => onRemoveEntry(e.id)}
                        className="p-1 text-muted-foreground hover:text-destructive transition-colors">
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default BookingSummary;
