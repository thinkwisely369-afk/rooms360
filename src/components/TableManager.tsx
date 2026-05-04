import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Pencil, Check, X, UtensilsCrossed, Wrench, Receipt, FileText } from "lucide-react";
import type { Table } from "@/hooks/useTables";
import type { TabItem } from "@/hooks/useServiceTabs";

interface AddForm { description: string; qty: string; unitPrice: string; category: "meal" | "other" }
const emptyForm = (): AddForm => ({ description: "", qty: "1", unitPrice: "", category: "meal" });

interface TableManagerProps {
  tables: Table[];
  addTable: (name: string) => void;
  removeTable: (id: string) => void;
  toggleTable: (id: string) => void;
  renameTable: (id: string, name: string) => void;
  tabs: Record<string, TabItem[]>;
  onAddTabItem: (tableId: string, item: Omit<TabItem, "id">) => void;
  onRemoveTabItem: (tableId: string, itemId: string) => void;
  onBill: (tableId: string) => void;
}

const fmtLKR = (n: number) => `LKR ${n.toLocaleString("en-LK")}`;

const TableManager = ({ tables, addTable, removeTable, toggleTable, renameTable, tabs, onAddTabItem, onRemoveTabItem, onBill }: TableManagerProps) => {
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [addingFor, setAddingFor] = useState<string | null>(null);
  const [addForm, setAddForm] = useState<AddForm>(emptyForm());

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addTable(newName);
    setNewName("");
  };

  const saveEdit = () => {
    if (editingId && editName.trim()) renameTable(editingId, editName.trim());
    setEditingId(null);
  };

  const openAddForm = (tableId: string) => {
    setAddingFor(tableId);
    setAddForm(emptyForm());
  };

  const submitTabItem = (tableId: string) => {
    if (!addForm.description.trim()) return;
    onAddTabItem(tableId, {
      description: addForm.description.trim(),
      qty: Math.max(1, parseInt(addForm.qty) || 1),
      unitPrice: parseFloat(addForm.unitPrice) || 0,
      category: addForm.category,
    });
    setAddingFor(null);
  };

  const occupiedTables = tables.filter(t => t.status === "occupied");

  return (
    <div className="space-y-5">
      {/* Add table form */}
      <form onSubmit={handleAdd} className="flex gap-2">
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Table name (e.g. Table 1, Patio)"
          className="flex-1 h-10 rounded-xl border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <button type="submit"
          className="h-10 px-4 rounded-xl bg-primary text-primary-foreground text-sm font-medium flex items-center gap-1.5 hover:bg-primary/90 transition-colors">
          <Plus size={16} /> Add
        </button>
      </form>

      {/* Table cards grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        <AnimatePresence>
          {tables.map((table) => {
            const itemCount = (tabs[table.id] || []).length;
            return (
              <motion.div key={table.id} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                className={`rounded-xl border p-3 transition-colors cursor-pointer select-none ${
                  table.status === "available" ? "bg-emerald-muted border-emerald/20" : "bg-destructive/10 border-destructive/20"
                }`}
                onClick={() => editingId !== table.id && toggleTable(table.id)}>
                {editingId === table.id ? (
                  <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                    <input autoFocus value={editName} onChange={(e) => setEditName(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && saveEdit()}
                      className="flex-1 min-w-0 h-7 text-xs rounded-md border border-border bg-background px-2" />
                    <button onClick={saveEdit} className="p-1 text-emerald"><Check size={14} /></button>
                    <button onClick={() => setEditingId(null)} className="p-1 text-muted-foreground"><X size={14} /></button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start justify-between gap-1">
                      <span className={`text-sm font-semibold ${table.status === "available" ? "text-emerald" : "text-destructive"}`}>
                        {table.name}
                      </span>
                      <div className="flex gap-0.5 -mt-1 -mr-1" onClick={e => e.stopPropagation()}>
                        <button onClick={() => { setEditingId(table.id); setEditName(table.name); }}
                          className="p-1 text-muted-foreground hover:text-foreground"><Pencil size={12} /></button>
                        <button onClick={() => removeTable(table.id)}
                          className="p-1 text-muted-foreground hover:text-destructive"><Trash2 size={12} /></button>
                      </div>
                    </div>
                    <p className="text-[10px] uppercase tracking-wider opacity-70 mt-1">{table.status}</p>
                    {table.status === "occupied" && itemCount > 0 && (
                      <div className="mt-1 flex items-center gap-1">
                        <Receipt size={10} className="text-destructive/70" />
                        <span className="text-[10px] text-destructive/80 font-medium">{itemCount} item{itemCount > 1 ? "s" : ""}</span>
                      </div>
                    )}
                  </>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {tables.length === 0 && (
        <p className="text-center text-sm text-muted-foreground py-4">No tables yet. Add your first table above.</p>
      )}

      {/* Running tabs for occupied tables */}
      {occupiedTables.length > 0 && (
        <div className="space-y-3 pt-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
            <Receipt size={12} /> Running Tabs
          </p>
          {occupiedTables.map(table => {
            const items = tabs[table.id] || [];
            const total = items.reduce((s, i) => s + i.qty * i.unitPrice, 0);
            return (
              <div key={table.id} className="rounded-xl border border-destructive/20 bg-destructive/5 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="font-semibold text-sm text-foreground">{table.name}</span>
                    {total > 0 && <span className="ml-2 text-xs font-bold text-destructive">{fmtLKR(total)}</span>}
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => openAddForm(table.id)}
                      className="flex items-center gap-1 text-xs font-medium text-primary hover:underline">
                      <Plus size={12} /> Add item
                    </button>
                    <button
                      onClick={() => onBill(table.id)}
                      className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald text-white hover:bg-emerald/90 transition-colors">
                      <FileText size={11} /> Bill & Close
                    </button>
                  </div>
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
                        <button onClick={() => onRemoveTabItem(table.id, item.id)}
                          className="shrink-0 text-muted-foreground hover:text-destructive"><X size={12} /></button>
                      </div>
                    ))}
                  </div>
                )}

                {items.length === 0 && addingFor !== table.id && (
                  <p className="text-xs text-muted-foreground italic">No items yet. Add meals or services above.</p>
                )}

                <AnimatePresence>
                  {addingFor === table.id && (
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
                          onKeyDown={e => e.key === "Enter" && submitTabItem(table.id)}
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
                        <button onClick={() => submitTabItem(table.id)}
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

export default TableManager;
