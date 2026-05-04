import { useMemo, useRef, useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Upload, FileDown, Send, Image as ImageIcon, Pencil, Eye, X, Tag } from "lucide-react";
import {
  type InvoiceData,
  type InvoiceLineItem,
  computeTotals,
  lineTotal,
  generateInvoicePdf,
  buildWhatsAppMessage,
  openWhatsApp,
} from "@/lib/invoice";

const newItem = (): InvoiceLineItem => ({
  id: `i${Date.now()}${Math.random().toString(36).slice(2, 6)}`,
  description: "",
  qty: 1,
  unitPrice: 0,
});

const fmt = (n: number) =>
  `LKR ${n.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const LOGO_KEY = "invoice_logo";
const BIZ_KEY  = "invoice_biz_name";

// ── Line items section — defined OUTSIDE InvoiceBuilder to prevent remount on each render ──
interface SectionProps {
  title: string;
  section: "roomCharges" | "meals" | "customItems";
  items: InvoiceLineItem[];
  onAdd: () => void;
  onUpdate: (id: string, patch: Partial<InvoiceLineItem>) => void;
  onRemove: (id: string) => void;
}

const LineSection = ({ title, items, onAdd, onUpdate, onRemove }: SectionProps) => (
  <div className="space-y-2">
    <div className="flex items-center justify-between">
      <h4 className="text-sm font-semibold text-foreground">{title}</h4>
      <button
        onClick={onAdd}
        className="text-xs font-medium text-primary flex items-center gap-1 hover:underline"
      >
        <Plus size={12} /> Add
      </button>
    </div>
    {items.length === 0 ? (
      <p className="text-xs text-muted-foreground italic">None added.</p>
    ) : (
      <div className="space-y-2">
        {items.map((item) => (
          <div key={item.id} className="grid grid-cols-12 gap-2 items-center">
            <input
              value={item.description}
              onChange={(e) => onUpdate(item.id, { description: e.target.value })}
              placeholder="Description"
              className="col-span-6 h-9 rounded-lg border border-border bg-background px-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <input
              type="number"
              min={0}
              value={item.qty}
              onChange={(e) => onUpdate(item.id, { qty: Number(e.target.value) || 0 })}
              className="col-span-2 h-9 rounded-lg border border-border bg-background px-2 text-sm text-right"
            />
            <input
              type="number"
              min={0}
              value={item.unitPrice}
              onChange={(e) => onUpdate(item.id, { unitPrice: Number(e.target.value) || 0 })}
              placeholder="Price"
              className="col-span-3 h-9 rounded-lg border border-border bg-background px-2 text-sm text-right"
            />
            <button
              onClick={() => onRemove(item.id)}
              className="col-span-1 text-muted-foreground hover:text-destructive flex justify-center"
              aria-label="Remove"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
    )}
  </div>
);

export interface InvoicePrefill {
  guestName: string;
  guestPhone: string;
  roomName: string;
  prefilledMeals?: Array<{ description: string; qty: number; unitPrice: number }>;
  prefilledOther?: Array<{ description: string; qty: number; unitPrice: number }>;
}

interface OccupiedEntry {
  id: string;
  name: string;
  tabItems: Array<{ description: string; qty: number; unitPrice: number; category: "meal" | "other" }>;
}

interface InvoiceBuilderProps {
  prefill?: InvoicePrefill | null;
  onPrefillApplied?: () => void;
  occupiedRooms?: OccupiedEntry[];
  occupiedTables?: OccupiedEntry[];
}

const InvoiceBuilder = ({ prefill, onPrefillApplied, occupiedRooms = [], occupiedTables = [] }: InvoiceBuilderProps = {}) => {
  const [data, setData] = useState<InvoiceData>({
    businessName: localStorage.getItem(BIZ_KEY) || "",
    logoDataUrl: localStorage.getItem(LOGO_KEY) || null,
    guestName: "",
    guestPhone: "",
    invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
    date: new Date().toLocaleDateString("en-LK"),
    roomCharges: [{ ...newItem(), description: "Room (per night)" }],
    meals: [],
    customItems: [],
    serviceFeePct: 0,
    taxPct: 0,
    notes: "",
  });
  const fileRef = useRef<HTMLInputElement>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [billFor, setBillFor] = useState("");

  const billForLabel = useMemo(() => {
    if (!billFor) return "";
    if (billFor === "takeaway") return "Take Away";
    if (billFor.startsWith("room:")) return `Room: ${billFor.slice(5)}`;
    if (billFor.startsWith("table:")) return `Table: ${billFor.slice(6)}`;
    return "";
  }, [billFor]);

  const handleBillFor = (value: string) => {
    setBillFor(value);
    if (!value) return;

    let desc = "";
    let entry: OccupiedEntry | undefined;

    if (value === "takeaway") {
      desc = "Take Away";
    } else if (value.startsWith("room:")) {
      const id = value.slice(5);
      entry = occupiedRooms.find(r => r.id === id);
      desc = entry?.name ?? id;
    } else if (value.startsWith("table:")) {
      const id = value.slice(6);
      entry = occupiedTables.find(t => t.id === id);
      desc = entry?.name ?? id;
    }

    const tabItems = entry?.tabItems ?? [];
    setData(d => ({
      ...d,
      roomCharges: d.roomCharges.length > 0
        ? d.roomCharges.map((item, i) => i === 0 ? { ...item, description: desc } : item)
        : [{ ...newItem(), description: desc }],
      meals: tabItems
        .filter(i => i.category === "meal")
        .map(i => ({ ...newItem(), description: i.description, qty: i.qty, unitPrice: i.unitPrice })),
      customItems: tabItems
        .filter(i => i.category === "other")
        .map(i => ({ ...newItem(), description: i.description, qty: i.qty, unitPrice: i.unitPrice })),
    }));
  };

  useEffect(() => {
    if (!prefill) return;
    setData(d => ({
      ...d,
      guestName: prefill.guestName,
      guestPhone: prefill.guestPhone,
      invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
      date: new Date().toLocaleDateString("en-LK"),
      roomCharges: [{ ...newItem(), description: prefill.roomName }],
      meals: (prefill.prefilledMeals || []).map(m => ({ ...newItem(), ...m })),
      customItems: (prefill.prefilledOther || []).map(i => ({ ...newItem(), ...i })),
      notes: "",
    }));
    setBillFor("");
    onPrefillApplied?.();
  }, [prefill]);

  // Auto-apply 10% service charge when any meal or other-service line has a non-zero total
  const hasMealsOrServices = useMemo(
    () => [...data.meals, ...data.customItems].some(i => lineTotal(i) > 0),
    [data.meals, data.customItems],
  );

  useEffect(() => {
    setData(d => {
      if (hasMealsOrServices && d.serviceFeePct === 0) return { ...d, serviceFeePct: 10 };
      if (!hasMealsOrServices && d.serviceFeePct === 10) return { ...d, serviceFeePct: 0 };
      return d;
    });
  }, [hasMealsOrServices]);

  const totals = useMemo(() => computeTotals(data), [data]);

  const update = <K extends keyof InvoiceData>(key: K, value: InvoiceData[K]) =>
    setData((d) => ({ ...d, [key]: value }));

  const updateItem = useCallback((
    section: "roomCharges" | "meals" | "customItems",
    id: string,
    patch: Partial<InvoiceLineItem>
  ) =>
    setData((d) => ({
      ...d,
      [section]: d[section].map((i) => (i.id === id ? { ...i, ...patch } : i)),
    })), []);

  const addItem = useCallback((section: "roomCharges" | "meals" | "customItems") =>
    setData((d) => ({ ...d, [section]: [...d[section], newItem()] })), []);

  const removeItem = useCallback((section: "roomCharges" | "meals" | "customItems", id: string) =>
    setData((d) => ({ ...d, [section]: d[section].filter((i) => i.id !== id) })), []);

  // Stable callbacks per section so LineSection never gets new function refs on unrelated re-renders
  const addRoom    = useCallback(() => addItem("roomCharges"), [addItem]);
  const addMeal    = useCallback(() => addItem("meals"), [addItem]);
  const addCustom  = useCallback(() => addItem("customItems"), [addItem]);
  const updateRoom = useCallback((id: string, p: Partial<InvoiceLineItem>) => updateItem("roomCharges", id, p), [updateItem]);
  const updateMeal = useCallback((id: string, p: Partial<InvoiceLineItem>) => updateItem("meals", id, p), [updateItem]);
  const updateCustom = useCallback((id: string, p: Partial<InvoiceLineItem>) => updateItem("customItems", id, p), [updateItem]);
  const removeRoom   = useCallback((id: string) => removeItem("roomCharges", id), [removeItem]);
  const removeMeal   = useCallback((id: string) => removeItem("meals", id), [removeItem]);
  const removeCustom = useCallback((id: string) => removeItem("customItems", id), [removeItem]);

  const handleLogo = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      update("logoDataUrl", dataUrl);
      localStorage.setItem(LOGO_KEY, dataUrl);
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    if (data.businessName) localStorage.setItem(BIZ_KEY, data.businessName);
  }, [data.businessName]);

  const downloadPdf = () => {
    const doc = generateInvoicePdf(data);
    doc.save(`${data.invoiceNumber}.pdf`);
  };

  const sendWhatsApp = () => {
    if (!data.guestPhone) {
      alert("Please add the guest's phone number first.");
      return;
    }
    const doc = generateInvoicePdf(data);
    doc.save(`${data.invoiceNumber}.pdf`);
    const msg = buildWhatsAppMessage(data) + "\n\n_PDF invoice attached._";
    setTimeout(() => openWhatsApp(data.guestPhone, msg), 300);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      {/* Branding */}
      <div className="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-4 items-start">
        <div className="flex flex-col items-center gap-1.5">
          {data.logoDataUrl ? (
            <>
              <div className="w-24 h-24 rounded-2xl border border-border overflow-hidden bg-muted/30 flex items-center justify-center">
                <img src={data.logoDataUrl} alt="Logo" className="w-full h-full object-contain" />
              </div>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors"
              >
                <Pencil size={11} /> Change logo
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="w-24 h-24 rounded-2xl border-2 border-dashed border-border flex flex-col items-center justify-center gap-1 text-muted-foreground hover:border-primary hover:text-primary transition-colors bg-muted/30"
            >
              <ImageIcon size={20} />
              <span className="text-[10px]">Add logo</span>
            </button>
          )}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleLogo(e.target.files[0])}
        />
        <div className="space-y-2">
          <input
            value={data.businessName}
            onChange={(e) => update("businessName", e.target.value)}
            placeholder="Business name (e.g. The Amber Suite)"
            className="w-full h-10 rounded-xl border border-border bg-background px-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              value={data.invoiceNumber}
              onChange={(e) => update("invoiceNumber", e.target.value)}
              placeholder="Invoice #"
              className="h-9 rounded-lg border border-border bg-background px-2 text-sm"
            />
            <input
              value={data.date}
              onChange={(e) => update("date", e.target.value)}
              placeholder="Date"
              className="h-9 rounded-lg border border-border bg-background px-2 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Bill for */}
      <div className="space-y-2">
        <label className="text-xs text-muted-foreground font-medium">Bill for</label>
        <select
          value={billFor}
          onChange={e => handleBillFor(e.target.value)}
          className="w-full h-10 rounded-xl border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="">Select…</option>
          {occupiedRooms.map(r => (
            <option key={`room:${r.id}`} value={`room:${r.id}`}>Room: {r.name}</option>
          ))}
          {occupiedTables.map(t => (
            <option key={`table:${t.id}`} value={`table:${t.id}`}>Table: {t.name}</option>
          ))}
          <option value="takeaway">Take Away</option>
        </select>
        {billForLabel && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary/8 border border-primary/20">
            <Tag size={13} className="text-primary shrink-0" />
            <span className="text-sm font-semibold text-primary">{billForLabel}</span>
          </div>
        )}
      </div>

      {/* Guest */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <input
          value={data.guestName}
          onChange={(e) => update("guestName", e.target.value)}
          placeholder="Guest name"
          className="h-10 rounded-xl border border-border bg-background px-3 text-sm"
        />
        <input
          value={data.guestPhone}
          onChange={(e) => update("guestPhone", e.target.value)}
          placeholder="Guest WhatsApp (e.g. +94771234567)"
          className="h-10 rounded-xl border border-border bg-background px-3 text-sm"
        />
      </div>

      {/* Sections */}
      <div className="space-y-5">
        <LineSection title="Room charges" section="roomCharges"
          items={data.roomCharges} onAdd={addRoom} onUpdate={updateRoom} onRemove={removeRoom} />
        <LineSection title="Meals" section="meals"
          items={data.meals} onAdd={addMeal} onUpdate={updateMeal} onRemove={removeMeal} />
        <LineSection title="Other charges" section="customItems"
          items={data.customItems} onAdd={addCustom} onUpdate={updateCustom} onRemove={removeCustom} />
      </div>

      {/* Fees */}
      <div className="grid grid-cols-2 gap-3">
        <label className="space-y-1">
          <span className="text-xs text-muted-foreground flex items-center gap-1.5">
            Service charge %
            {hasMealsOrServices && (
              <span className="bg-amber-100 text-amber-700 text-[10px] font-semibold px-1.5 py-0.5 rounded-full">
                Auto 10%
              </span>
            )}
          </span>
          <input
            type="number"
            min={0}
            value={data.serviceFeePct}
            onChange={(e) => update("serviceFeePct", Number(e.target.value) || 0)}
            className="w-full h-10 rounded-xl border border-border bg-background px-3 text-sm"
          />
        </label>
        <label className="space-y-1">
          <span className="text-xs text-muted-foreground">Tax %</span>
          <input
            type="number"
            min={0}
            value={data.taxPct}
            onChange={(e) => update("taxPct", Number(e.target.value) || 0)}
            className="w-full h-10 rounded-xl border border-border bg-background px-3 text-sm"
          />
        </label>
      </div>

      <textarea
        value={data.notes}
        onChange={(e) => update("notes", e.target.value)}
        placeholder="Notes (payment instructions, thank-you message, etc.)"
        rows={2}
        className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
      />

      {/* Totals */}
      <div className="rounded-2xl bg-muted/40 border border-border p-4 space-y-1.5">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Subtotal</span>
          <span className="font-medium">{fmt(totals.subtotal)}</span>
        </div>
        {data.serviceFeePct > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Service fee</span>
            <span>{fmt(totals.serviceFee)}</span>
          </div>
        )}
        {data.taxPct > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Tax</span>
            <span>{fmt(totals.tax)}</span>
          </div>
        )}
        <div className="flex justify-between pt-2 border-t border-border text-base font-semibold">
          <span>Total</span>
          <span className="text-emerald">{fmt(totals.total)}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-2">
        <button
          onClick={() => setShowPreview(true)}
          className="flex-1 h-11 rounded-xl border border-primary/40 bg-primary/5 text-primary font-medium text-sm flex items-center justify-center gap-2 hover:bg-primary/10 transition-colors"
        >
          <Eye size={16} /> Preview
        </button>
        <button
          onClick={downloadPdf}
          className="flex-1 h-11 rounded-xl border border-border bg-background text-foreground font-medium text-sm flex items-center justify-center gap-2 hover:bg-muted transition-colors"
        >
          <FileDown size={16} /> Download PDF
        </button>
        <button
          onClick={sendWhatsApp}
          className="flex-1 h-11 rounded-xl bg-emerald text-white font-medium text-sm flex items-center justify-center gap-2 hover:bg-emerald/90 transition-colors"
        >
          <Send size={16} /> Send via WhatsApp
        </button>
      </div>
      <p className="text-xs text-muted-foreground text-center">
        <Upload size={11} className="inline mr-1" />
        WhatsApp doesn't allow auto-attaching files via link — the PDF downloads first, then attach it manually in the chat that opens.
      </p>

      {/* Invoice Preview Modal */}
      <AnimatePresence>
        {showPreview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center p-4 overflow-y-auto"
            onClick={() => setShowPreview(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.2 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-6 overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-6 py-3 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Invoice Preview</span>
                  {billForLabel && (
                    <span className="flex items-center gap-1 text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">
                      <Tag size={10} /> {billForLabel}
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={downloadPdf}
                    className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
                  >
                    <FileDown size={13} /> Download
                  </button>
                  <button
                    onClick={() => setShowPreview(false)}
                    className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 transition-colors"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              <div className="px-8 py-8 space-y-6 text-gray-800 font-sans">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    {data.logoDataUrl && (
                      <img src={data.logoDataUrl} alt="logo" className="h-14 w-auto object-contain mb-2" />
                    )}
                  </div>
                  <div className="text-right">
                    <h1 className="text-2xl font-bold text-gray-900">{data.businessName || "Invoice"}</h1>
                    <p className="text-sm text-gray-400 mt-0.5">Invoice #{data.invoiceNumber}</p>
                    <p className="text-sm text-gray-400">{data.date}</p>
                    {billForLabel && (
                      <p className="text-xs font-semibold text-emerald-600 mt-1">{billForLabel}</p>
                    )}
                  </div>
                </div>

                <div className="h-px bg-emerald-500/30" />

                <div>
                  <p className="text-[11px] uppercase tracking-widest text-gray-400 font-semibold mb-1">Bill To</p>
                  <p className="font-semibold text-gray-900">{data.guestName || "—"}</p>
                  {data.guestPhone && <p className="text-sm text-gray-500">{data.guestPhone}</p>}
                </div>

                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-emerald-600 text-white">
                      <th className="text-left px-3 py-2 rounded-tl-lg font-medium">Description</th>
                      <th className="text-right px-3 py-2 font-medium w-12">Qty</th>
                      <th className="text-right px-3 py-2 font-medium w-28">Unit Price</th>
                      <th className="text-right px-3 py-2 rounded-tr-lg font-medium w-28">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ...data.roomCharges.map(i => ({ ...i, _section: "Room" })),
                      ...data.meals.map(i => ({ ...i, _section: "Meal" })),
                      ...data.customItems.map(i => ({ ...i, _section: "Other" })),
                    ].map((item, idx) => (
                      <tr key={item.id} className={idx % 2 === 0 ? "bg-gray-50" : "bg-white"}>
                        <td className="px-3 py-2 text-gray-700">
                          <span className="text-gray-400 text-xs mr-1">{item._section}:</span>
                          {item.description || "—"}
                        </td>
                        <td className="px-3 py-2 text-right text-gray-600">{item.qty}</td>
                        <td className="px-3 py-2 text-right text-gray-600">{fmt(item.unitPrice)}</td>
                        <td className="px-3 py-2 text-right font-medium">{fmt(lineTotal(item))}</td>
                      </tr>
                    ))}
                    {data.roomCharges.length === 0 && data.meals.length === 0 && data.customItems.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-3 py-4 text-center text-gray-400 italic text-xs">No items added yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>

                <div className="flex justify-end">
                  <div className="w-64 space-y-1.5">
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>Subtotal</span><span>{fmt(totals.subtotal)}</span>
                    </div>
                    {data.serviceFeePct > 0 && (
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>Service fee ({data.serviceFeePct}%)</span><span>{fmt(totals.serviceFee)}</span>
                      </div>
                    )}
                    {data.taxPct > 0 && (
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>Tax ({data.taxPct}%)</span><span>{fmt(totals.tax)}</span>
                      </div>
                    )}
                    <div className="flex justify-between pt-2 border-t border-gray-200 text-base font-bold text-gray-900">
                      <span>Total</span><span className="text-emerald-600">{fmt(totals.total)}</span>
                    </div>
                  </div>
                </div>

                {data.notes && (
                  <div className="bg-gray-50 rounded-xl px-4 py-3">
                    <p className="text-[11px] uppercase tracking-widest text-gray-400 font-semibold mb-1">Notes</p>
                    <p className="text-sm text-gray-600 whitespace-pre-wrap">{data.notes}</p>
                  </div>
                )}

                <p className="text-center text-[10px] text-gray-300 pt-2">Generated by Rooms360 · rooms360.lk</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default InvoiceBuilder;
