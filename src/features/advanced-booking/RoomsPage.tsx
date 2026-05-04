import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import api from './api';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { BedDouble, User, Sparkles, Wrench, Eye, Plus, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

const statusConfig: Record<string, { label: string; color: string; bg: string }> = {
  available:   { label: 'Available',   color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200' },
  occupied:    { label: 'Occupied',    color: 'text-blue-700',    bg: 'bg-blue-50 border-blue-200' },
  reserved:    { label: 'Reserved',    color: 'text-purple-700',  bg: 'bg-purple-50 border-purple-200' },
  maintenance: { label: 'Maintenance', color: 'text-red-700',     bg: 'bg-red-50 border-red-200' },
};

const hkConfig: Record<string, { icon: typeof Sparkles; label: string; color: string }> = {
  clean:     { icon: Sparkles, label: 'Clean',     color: 'text-emerald-600' },
  dirty:     { icon: Wrench,   label: 'Dirty',     color: 'text-amber-600' },
  inspected: { icon: Eye,      label: 'Inspected', color: 'text-blue-600' },
};

const ROOM_TYPES = ['standard', 'deluxe', 'suite', 'penthouse'] as const;
const STATUSES   = ['available', 'occupied', 'reserved', 'maintenance'] as const;
const HK_STATUSES = ['clean', 'dirty', 'inspected'] as const;

const emptyForm = { number: '', floor: '1', type: 'standard', status: 'available', housekeeping: 'clean', rate: '' };

export default function RoomsPage() {
  const queryClient = useQueryClient();
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterFloor, setFilterFloor] = useState('all');

  // Dialog state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<any | null>(null);
  const [form, setForm] = useState<any>(emptyForm);
  const [saving, setSaving] = useState(false);

  const { data: rooms = [], isLoading } = useQuery({
    queryKey: ['advanced-rooms'],
    queryFn: async () => (await api.get('/rooms')).data,
  });

  const filtered = rooms.filter((r: any) => {
    if (filterStatus !== 'all' && r.status !== filterStatus) return false;
    if (filterFloor !== 'all' && r.floor.toString() !== filterFloor) return false;
    return true;
  });

  const floors = [...new Set(rooms.map((r: any) => r.floor))].sort();

  const openAdd = () => {
    setEditingRoom(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (room: any) => {
    setEditingRoom(room);
    setForm({
      number:       room.number,
      floor:        room.floor.toString(),
      type:         room.type,
      status:       room.status,
      housekeeping: room.housekeeping,
      rate:         room.rate.toString(),
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.number.trim() || !form.rate) {
      toast.error('Room number and rate are required');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        number:       form.number.trim(),
        floor:        parseInt(form.floor),
        type:         form.type,
        status:       form.status,
        housekeeping: form.housekeeping,
        rate:         parseFloat(form.rate),
      };
      if (editingRoom) {
        await api.put(`/rooms/${editingRoom.id}`, payload);
        toast.success(`Room ${payload.number} updated`);
      } else {
        await api.post('/rooms', payload);
        toast.success(`Room ${payload.number} added`);
      }
      queryClient.invalidateQueries({ queryKey: ['advanced-rooms'] });
      setDialogOpen(false);
    } catch (err: any) {
      const msg = err?.response?.data?.message
        ?? err?.response?.data?.errors?.number?.[0]
        ?? 'Failed to save room';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (room: any) => {
    try {
      await api.delete(`/rooms/${room.id}`);
      toast.success(`Room ${room.number} deleted`);
      queryClient.invalidateQueries({ queryKey: ['advanced-rooms'] });
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Failed to delete room');
    }
  };

  const set = (key: string) => (val: string) => setForm((p: any) => ({ ...p, [key]: val }));

  if (isLoading) return <div className="p-8 text-center text-muted-foreground">Loading rooms...</div>;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Room Status Grid</h1>
          <p className="text-muted-foreground">Live room availability and housekeeping status</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-[140px]"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              {STATUSES.map(s => <SelectItem key={s} value={s} className="capitalize">{statusConfig[s].label}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterFloor} onValueChange={setFilterFloor}>
            <SelectTrigger className="w-[120px]"><SelectValue placeholder="Floor" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Floors</SelectItem>
              {floors.map((f: any) => <SelectItem key={f} value={f.toString()}>Floor {f}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button onClick={openAdd}>
            <Plus className="h-4 w-4 mr-1" /> Add Room
          </Button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3">
        {Object.entries(statusConfig).map(([key, cfg]) => (
          <div key={key} className="flex items-center gap-1.5 text-xs">
            <span className={`h-3 w-3 rounded-sm border ${cfg.bg}`} />
            <span className="text-muted-foreground">{cfg.label}</span>
          </div>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
        {filtered.map((room: any) => {
          const sc = statusConfig[room.status] ?? statusConfig.available;
          const hk = hkConfig[room.housekeeping] ?? hkConfig.clean;
          const HkIcon = hk.icon;
          return (
            <Card key={room.id} className={`border-2 ${sc.bg} transition-all hover:shadow-md group relative`}>
              {/* Action buttons — appear on hover */}
              <div className="absolute top-1.5 right-1.5 hidden group-hover:flex gap-1 z-10">
                <button
                  onClick={() => openEdit(room)}
                  className="h-6 w-6 rounded bg-white/80 dark:bg-black/50 flex items-center justify-center hover:bg-white shadow-sm"
                  title="Edit room"
                >
                  <Pencil className="h-3 w-3 text-foreground" />
                </button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <button
                      className="h-6 w-6 rounded bg-white/80 dark:bg-black/50 flex items-center justify-center hover:bg-white shadow-sm"
                      title="Delete room"
                    >
                      <Trash2 className="h-3 w-3 text-destructive" />
                    </button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Room {room.number}?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This permanently removes the room. Rooms with active bookings cannot be deleted.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => handleDelete(room)}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>

              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-lg font-bold">{room.number}</span>
                  <BedDouble className={`h-4 w-4 ${sc.color}`} />
                </div>
                <Badge variant="outline" className={`text-xs mb-2 ${sc.color} border-current`}>
                  {sc.label}
                </Badge>
                <p className="text-xs text-muted-foreground capitalize mb-1">{room.type}</p>
                <div className={`flex items-center gap-1 text-xs ${hk.color}`}>
                  <HkIcon className="h-3 w-3" />{hk.label}
                </div>
                {room.guest && (
                  <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground border-t pt-2">
                    <User className="h-3 w-3" />{room.guest}
                  </div>
                )}
                <p className="text-xs font-semibold mt-1">LKR {room.rate.toLocaleString()}/night</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filtered.length === 0 && !isLoading && (
        <div className="text-center py-16 text-muted-foreground">
          No rooms match the current filters.
        </div>
      )}

      {/* Add / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={open => { if (!open) setDialogOpen(false); }}>
        <DialogContent className="sm:max-w-[460px]">
          <DialogHeader>
            <DialogTitle>{editingRoom ? `Edit Room ${editingRoom.number}` : 'Add New Room'}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 pt-1">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Room Number *</Label>
                <Input
                  placeholder="e.g. 101"
                  value={form.number}
                  onChange={e => setForm((p: any) => ({ ...p, number: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Floor *</Label>
                <Input
                  type="number"
                  min="1"
                  value={form.floor}
                  onChange={e => setForm((p: any) => ({ ...p, floor: e.target.value }))}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Room Type *</Label>
                <Select value={form.type} onValueChange={set('type')}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {ROOM_TYPES.map(t => (
                      <SelectItem key={t} value={t} className="capitalize">{t.charAt(0).toUpperCase() + t.slice(1)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Rate / Night (LKR) *</Label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={form.rate}
                  onChange={e => setForm((p: any) => ({ ...p, rate: e.target.value }))}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Status</Label>
                <Select value={form.status} onValueChange={set('status')}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {STATUSES.map(s => (
                      <SelectItem key={s} value={s}>{statusConfig[s].label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Housekeeping</Label>
                <Select value={form.housekeeping} onValueChange={set('housekeeping')}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {HK_STATUSES.map(s => (
                      <SelectItem key={s} value={s} className="capitalize">{s.charAt(0).toUpperCase() + s.slice(1)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <DialogFooter className="pt-2">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? 'Saving…' : editingRoom ? 'Save Changes' : 'Add Room'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
