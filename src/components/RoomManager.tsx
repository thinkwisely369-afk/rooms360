import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Pencil, Check, X, UtensilsCrossed, Wrench, Receipt } from "lucide-react";
import type { Room } from "@/lib/data";
import type { TabItem } from "@/hooks/useServiceTabs";

interface AddForm { description: string; qty: string; unitPrice: string; category: "meal" | "other" }
const emptyForm = (): AddForm => ({ description: "", qty: "1", unitPrice: "", category: "meal" });

interface RoomManagerProps {
  rooms: Room[];
  addRoom: (name: string, hasAc: boolean) => void;
  removeRoom: (id: string) => void;
  toggleAc: (id: string) => void;
  renameRoom: (id: string, name: string) => void;
  tabs: Record<string, TabItem[]>;
  onAddTabItem: (roomId: string, item: Omit<TabItem, "id">) => void;
  onRemoveTabItem: (roomId: string, itemId: string) => void;
}

const fmtLKR = (n: number) => `LKR ${n.toLocaleString("en-LK")}`;

const RoomManager = ({ rooms, addRoom, removeRoom, toggleAc, renameRoom, tabs, onAddTabItem, onRemoveTabItem }: RoomManagerProps) => {
  const [newName, setNewName] = useState("");
  const [isAc, setIsAc] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [addingFor, setAddingFor] = useState<string | null>(null);
  const [addForm, setAddForm] = useState<AddForm>(emptyForm());

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addRoom(newName, isAc);
    setNewName("");
    setIsAc(false);
  };

  const saveEdit = () => {
    if (editingId && editName.trim()) renameRoom(editingId, editName.trim());
    setEditingId(null);
  };

  const openAddForm = (roomId: string) => {
    setAddingFor(roomId);
    setAddForm(emptyForm());
  };

  const submitTabItem = (roomId: string) => {
    if (!addForm.description.trim()) return;
    onAddTabItem(roomId, {
      description: addForm.description.trim(),
      qty: Math.max(1, parseInt(addForm.qty) || 1),
      unitPrice: parseFloat(addForm.unitPrice) || 0,
      category: addForm.category,
    });
    setAddingFor(null);
  };

  const occupiedRooms = rooms.filter(r => r.status === "occupied");

  return (
    <div className="space-y-5">
      {/* Add room form */}
      <form onSubmit={handleAdd} className="flex flex-col gap-2">
        <div className="flex gap-2">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Room name (e.g. Room 401, Garden Suite)"
            className="flex-1 h-10 rounded-xl border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <button type="submit"
            className="h-10 px-4 rounded-xl bg-primary text-primary-foreground text-sm font-medium flex items-center gap-1.5 hover:bg-primary/90 transition-colors">
            <Plus size={16} /> Add
          </button>
        </div>
        <div className="flex items-center gap-2 px-1">
          <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
            <input type="checkbox" checked={isAc} onChange={(e) => setIsAc(e.target.checked)}
              className="rounded border-border text-primary focus:ring-primary" />
            Has Air Conditioning?
          </label>
        </div>
      </form>

      {/* Room cards grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        <AnimatePresence>
          {rooms.map((room) => {
            const itemCount = (tabs[room.id] || []).length;
            return (
              <motion.div key={room.id} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                className={`rounded-xl border p-3 transition-colors ${
                  room.status === "available" ? "bg-emerald-muted border-emerald/20" : "bg-destructive/10 border-destructive/20"
                }`}>
                {editingId === room.id ? (
                  <div className="flex items-center gap-1">
                    <input autoFocus value={editName} onChange={(e) => setEditName(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && saveEdit()}
                      className="flex-1 min-w-0 h-7 text-xs rounded-md border border-border bg-background px-2" />
                    <button onClick={saveEdit} className="p-1 text-emerald"><Check size={14} /></button>
                    <button onClick={() => setEditingId(null)} className="p-1 text-muted-foreground"><X size={14} /></button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start justify-between gap-1">
                      <span className={`text-sm font-semibold ${room.status === "available" ? "text-emerald" : "text-destructive"}`}>
                        {room.name}
                      </span>
                      <div className="flex gap-0.5 -mt-1 -mr-1">
                        <button onClick={() => { setEditingId(room.id); setEditName(room.name); }}
                          className="p-1 text-muted-foreground hover:text-foreground"><Pencil size={12} /></button>
                        <button onClick={() => removeRoom(room.id)}
                          className="p-1 text-muted-foreground hover:text-destructive"><Trash2 size={12} /></button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-[10px] uppercase tracking-wider opacity-70">{room.status}</span>
                      <button onClick={() => toggleAc(room.id)}
                        className={`text-[9px] px-1.5 py-0.5 rounded uppercase font-bold border ${
                          room.hasAc ? "bg-primary/10 border-primary/20 text-primary" : "bg-muted border-transparent text-muted-foreground"
                        }`}>
                        {room.hasAc ? "AC" : "Non-AC"}
                      </button>
                    </div>
                    {room.status === "occupied" && itemCount > 0 && (
                      <div className="mt-1.5 flex items-center gap-1">
                        <Receipt size={10} className="text-destructive/70" />
                        <span className="text-[10px] text-destructive/80 font-medium">{itemCount} item{itemCount > 1 ? "s" : ""} on tab</span>
                      </div>
                    )}
                  </>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {rooms.length === 0 && (
        <p className="text-center text-sm text-muted-foreground py-4">No rooms yet. Add your first room above.</p>
      )}

      {/* Running tabs for occupied rooms */}
      {occupiedRooms.length > 0 && (
        <div className="space-y-3 pt-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
            <Receipt size={12} /> Running Tabs
          </p>
          {occupiedRooms.map(room => {
            const items = tabs[room.id] || [];
            const total = items.reduce((s, i) => s + i.qty * i.unitPrice, 0);
            return (
              <div key={room.id} className="rounded-xl border border-destructive/20 bg-destructive/5 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-sm text-foreground">{room.name}</span>
                    {total > 0 && <span className="ml-2 text-xs font-bold text-destructive">{fmtLKR(total)}</span>}
                  </div>
                  <button onClick={() => openAddForm(room.id)}
                    className="flex items-center gap-1 text-xs font-medium text-primary hover:underline">
                    <Plus size={12} /> Add item
                  </button>
                </div>

                {items.length > 0 && (
                  <div className="space-y-1.5">
                    {items.map(item => (
                      <div key={item.id} className="flex items-center gap-2 text-xs">
                        <span className={`shrink-0 px-1.5 py-0.5 rounded text-[9px] uppercase font-bold ${
                          item.category === "meal" ? "bg-amber-100 text-amber-700" : "bg-blue-100 text-blue-700"
                        }`}>
                          {item.category === "meal" ? "Meal" : "Svc"}
                        </span>
                        <span className="flex-1 truncate text-foreground">{item.description}</span>
                        <span className="text-muted-foreground shrink-0">×{item.qty}</span>
                        <span className="font-medium shrink-0">{fmtLKR(item.qty * item.unitPrice)}</span>
                        <button onClick={() => onRemoveTabItem(room.id, item.id)}
                          className="shrink-0 text-muted-foreground hover:text-destructive"><X size={12} /></button>
                      </div>
                    ))}
                  </div>
                )}

                {items.length === 0 && addingFor !== room.id && (
                  <p className="text-xs text-muted-foreground italic">No items yet. Add meals or services above.</p>
                )}

                {/* Inline add form */}
                <AnimatePresence>
                  {addingFor === room.id && (
                    <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
                      className="space-y-2 pt-1 border-t border-destructive/10">
                      <div className="flex gap-2">
                        <button onClick={() => setAddForm(f => ({ ...f, category: "meal" }))}
                          className={`flex items-center gap-1 text-xs px-2 py-1 rounded-lg border font-medium transition-colors ${
                            addForm.category === "meal" ? "bg-amber-100 border-amber-300 text-amber-700" : "border-border text-muted-foreground"
                          }`}>
                          <UtensilsCrossed size={11} /> Meal
                        </button>
                        <button onClick={() => setAddForm(f => ({ ...f, category: "other" }))}
                          className={`flex items-center gap-1 text-xs px-2 py-1 rounded-lg border font-medium transition-colors ${
                            addForm.category === "other" ? "bg-blue-100 border-blue-300 text-blue-700" : "border-border text-muted-foreground"
                          }`}>
                          <Wrench size={11} /> Service
                        </button>
                      </div>
                      <div className="grid grid-cols-12 gap-1.5 items-center">
                        <input autoFocus value={addForm.description}
                          onChange={e => setAddForm(f => ({ ...f, description: e.target.value }))}
                          onKeyDown={e => e.key === "Enter" && submitTabItem(room.id)}
                          placeholder="Description…"
                          className="col-span-5 h-8 rounded-lg border border-border bg-background px-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary" />
                        <input type="number" min={1} value={addForm.qty}
                          onChange={e => setAddForm(f => ({ ...f, qty: e.target.value }))}
                          placeholder="Qty"
                          className="col-span-2 h-8 rounded-lg border border-border bg-background px-2 text-xs text-right" />
                        <input type="number" min={0} value={addForm.unitPrice}
                          onChange={e => setAddForm(f => ({ ...f, unitPrice: e.target.value }))}
                          placeholder="Price"
                          className="col-span-3 h-8 rounded-lg border border-border bg-background px-2 text-xs text-right" />
                        <button onClick={() => submitTabItem(room.id)}
                          className="col-span-1 h-8 flex items-center justify-center rounded-lg bg-primary text-primary-foreground hover:bg-primary/90">
                          <Check size={13} />
                        </button>
                        <button onClick={() => setAddingFor(null)}
                          className="col-span-1 h-8 flex items-center justify-center rounded-lg border border-border text-muted-foreground hover:text-destructive">
                          <X size={13} />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default RoomManager;
