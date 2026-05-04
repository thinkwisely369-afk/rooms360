import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from './api';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Search, LogIn, LogOut, Eye, Plus, CalendarIcon, Pencil, XCircle, CreditCard, Shield, KeyRound } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format, differenceInDays, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const statusColors: Record<string, string> = {
  'confirmed': 'bg-blue-100 text-blue-700',
  'checked-in': 'bg-emerald-100 text-emerald-700',
  'checked-out': 'bg-muted text-muted-foreground',
  'cancelled': 'bg-red-100 text-red-700',
};

const paymentColors: Record<string, 'default' | 'secondary' | 'destructive'> = {
  paid: 'default',
  partial: 'secondary',
  pending: 'destructive',
};

const generateKeyCard = () => `KC-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

export default function ReservationsPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [newResOpen, setNewResOpen] = useState(false);
  const [editingRes, setEditingRes] = useState<any | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const { data: rooms = [] } = useQuery({
    queryKey: ['advanced-rooms'],
    queryFn: async () => (await api.get('/rooms')).data
  });

  const { data: queryReservations = [], isLoading } = useQuery({
    queryKey: ['advanced-reservations'],
    queryFn: async () => (await api.get('/reservations')).data
  });

  const [reservations, setReservations] = useState<any[]>([]);

  useEffect(() => {
    if (queryReservations.length > 0) {
      setReservations(queryReservations);
    }
  }, [queryReservations]);

  const availableRooms = rooms.filter((r: any) => r.status === 'available');

  // Check-in workflow state
  const [checkInOpen, setCheckInOpen] = useState(false);
  const [checkInRes, setCheckInRes] = useState<any | null>(null);
  const [idType, setIdType] = useState('passport');
  const [idNumber, setIdNumber] = useState('');
  const [idVerified, setIdVerified] = useState(false);
  const [keyCardNumber, setKeyCardNumber] = useState('');
  const [extraKeyCard, setExtraKeyCard] = useState(false);
  const [checkInNotes, setCheckInNotes] = useState('');

  // Check-out workflow state
  const [checkOutOpen, setCheckOutOpen] = useState(false);
  const [checkOutRes, setCheckOutRes] = useState<any | null>(null);
  const [keyReturned, setKeyReturned] = useState(false);
  const [minibarChecked, setMinibarChecked] = useState(false);
  const [roomInspected, setRoomInspected] = useState(false);
  const [checkOutNotes, setCheckOutNotes] = useState('');

  // Form state (shared for create & edit)
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [selectedRoom, setSelectedRoom] = useState('');
  const [checkInDate, setCheckInDate] = useState<Date>();
  const [checkOutDate, setCheckOutDate] = useState<Date>();
  const [notes, setNotes] = useState('');
  const [advancePayment, setAdvancePayment] = useState('');

  const filtered = reservations.filter(r => {
    if (statusFilter !== 'all' && r.status !== statusFilter) return false;
    if (search && !r.guestName.toLowerCase().includes(search.toLowerCase()) && !r.id.toLowerCase().includes(search.toLowerCase()) && !r.roomNumber.includes(search)) return false;
    return true;
  });

  const openCheckIn = (r: any) => {
    setCheckInRes(r);
    setIdType('passport');
    setIdNumber('');
    setIdVerified(false);
    setKeyCardNumber(generateKeyCard());
    setExtraKeyCard(false);
    setCheckInNotes('');
    setCheckInOpen(true);
  };

  const handleCheckInSubmit = () => {
    if (!checkInRes) return;
    if (!idNumber.trim()) {
      toast.error('Please enter the ID document number');
      return;
    }
    if (!idVerified) {
      toast.error('Please verify the guest\'s ID before proceeding');
      return;
    }
    setReservations(prev => prev.map(r => r.id === checkInRes.id ? { ...r, status: 'checked-in' as const } : r));
    toast.success(
      `${checkInRes.guestName} checked in to room ${checkInRes.roomNumber}. Key card: ${keyCardNumber}${extraKeyCard ? ' (+1 extra)' : ''}`,
    );
    setCheckInOpen(false);
  };

  const openCheckOut = (r: any) => {
    setCheckOutRes(r);
    setKeyReturned(false);
    setMinibarChecked(false);
    setRoomInspected(false);
    setCheckOutNotes('');
    setCheckOutOpen(true);
  };

  const handleCheckOutSubmit = () => {
    if (!checkOutRes) return;
    if (!keyReturned) {
      toast.error('Please confirm the key card has been returned');
      return;
    }
    const balance = checkOutRes.totalAmount - checkOutRes.paidAmount;
    if (balance > 0) {
      toast.warning(`Outstanding balance of LKR ${balance.toLocaleString()} for ${checkOutRes.guestName}. Please settle before check-out.`);
    }
    setReservations(prev => prev.map(r => r.id === checkOutRes.id ? { ...r, status: 'checked-out' as const } : r));
    toast.success(`${checkOutRes.guestName} checked out of room ${checkOutRes.roomNumber}`);
    setCheckOutOpen(false);
  };

  const handleCancel = (id: string) => {
    setReservations(prev => prev.map(r => r.id === id ? { ...r, status: 'cancelled' as const } : r));
    toast.success(`Reservation ${id} cancelled`);
  };

  const resetForm = () => {
    setGuestName('');
    setGuestEmail('');
    setGuestPhone('');
    setSelectedRoom('');
    setCheckInDate(undefined);
    setCheckOutDate(undefined);
    setNotes('');
    setAdvancePayment('');
    setEditingRes(null);
  };

  const openEdit = (r: any) => {
    setEditingRes(r);
    setGuestName(r.guestName);
    setGuestEmail(r.guestEmail);
    setGuestPhone(r.guestPhone);
    setSelectedRoom(r.roomNumber);
    setCheckInDate(parseISO(r.checkIn));
    setCheckOutDate(parseISO(r.checkOut));
    setNotes(r.notes ?? '');
    setAdvancePayment(r.paidAmount ? r.paidAmount.toString() : '');
    setEditOpen(true);
  };

  const handleSave = async () => {
    if (!guestName.trim() || !guestEmail.trim() || !selectedRoom || !checkInDate || !checkOutDate) {
      toast.error('Please fill in all required fields');
      return;
    }
    if (checkOutDate <= checkInDate) {
      toast.error('Check-out must be after check-in');
      return;
    }

    const room = rooms.find((r: any) => r.number === selectedRoom);
    if (!room) return;

    const nights = differenceInDays(checkOutDate, checkInDate);
    const totalAmount = nights * room.rate;

    if (editingRes) {
      setReservations(prev => prev.map(r => r.id === editingRes.id ? {
        ...r,
        guestName: guestName.trim(),
        guestEmail: guestEmail.trim(),
        guestPhone: guestPhone.trim(),
        roomNumber: room.number,
        roomType: room.type,
        checkIn: format(checkInDate, 'yyyy-MM-dd'),
        checkOut: format(checkOutDate, 'yyyy-MM-dd'),
        totalAmount,
        paidAmount: parseFloat(advancePayment) || r.paidAmount,
        paymentStatus: (parseFloat(advancePayment) || r.paidAmount) >= totalAmount ? 'paid' : ((parseFloat(advancePayment) || r.paidAmount) > 0 ? 'partial' : 'pending'),
        notes: notes.trim(),
      } : r));
      toast.success(`Reservation ${editingRes.id} updated`);
      resetForm();
      setEditOpen(false);
    } else {
      setSaving(true);
      try {
        const { data: newRes } = await api.post('/reservations', {
          guestName: guestName.trim(),
          guestEmail: guestEmail.trim(),
          guestPhone: guestPhone.trim(),
          roomNumber: room.number,
          checkIn: format(checkInDate, 'yyyy-MM-dd'),
          checkOut: format(checkOutDate, 'yyyy-MM-dd'),
          totalAmount,
          advancePayment: parseFloat(advancePayment) || 0,
          notes: notes.trim(),
        });
        setReservations(prev => [...prev, newRes]);
        toast.success(`Reservation ${newRes.id} created for ${newRes.guestName}`);
        resetForm();
        setNewResOpen(false);
      } catch (err: any) {
        toast.error(err?.response?.data?.message ?? 'Failed to create reservation');
      } finally {
        setSaving(false);
      }
    }
  };

  const selectableRooms = editingRes
    ? [...availableRooms, ...rooms.filter((r: any) => r.number === editingRes.roomNumber && !availableRooms.find((a: any) => a.number === r.number))]
    : availableRooms;

  const formContent = (
    <div className="space-y-4 pt-2">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <Label htmlFor="guestName">Guest Name *</Label>
          <Input id="guestName" placeholder="Full name" value={guestName} onChange={e => setGuestName(e.target.value)} className="mt-1.5" />
        </div>
        <div>
          <Label htmlFor="guestEmail">Email *</Label>
          <Input id="guestEmail" type="email" placeholder="email@example.com" value={guestEmail} onChange={e => setGuestEmail(e.target.value)} className="mt-1.5" />
        </div>
        <div>
          <Label htmlFor="guestPhone">Phone</Label>
          <Input id="guestPhone" placeholder="+1-555-0000" value={guestPhone} onChange={e => setGuestPhone(e.target.value)} className="mt-1.5" />
        </div>
      </div>

      <div>
        <Label>Room *</Label>
        <Select value={selectedRoom} onValueChange={setSelectedRoom}>
          <SelectTrigger className="mt-1.5">
            <SelectValue placeholder="Select a room" />
          </SelectTrigger>
          <SelectContent>
            {selectableRooms.map((r: any) => (
              <SelectItem key={r.id} value={r.number}>
                {r.number} — {r.type.charAt(0).toUpperCase() + r.type.slice(1)} (LKR {r.rate}/night)
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Check-in Date *</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className={cn("w-full mt-1.5 justify-start text-left font-normal", !checkInDate && "text-muted-foreground")}>
                <CalendarIcon className="mr-2 h-4 w-4" />
                {checkInDate ? format(checkInDate, 'PPP') : 'Pick date'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar mode="single" selected={checkInDate} onSelect={setCheckInDate} disabled={d => d < new Date()} initialFocus className="p-3 pointer-events-auto" />
            </PopoverContent>
          </Popover>
        </div>
        <div>
          <Label>Check-out Date *</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className={cn("w-full mt-1.5 justify-start text-left font-normal", !checkOutDate && "text-muted-foreground")}>
                <CalendarIcon className="mr-2 h-4 w-4" />
                {checkOutDate ? format(checkOutDate, 'PPP') : 'Pick date'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar mode="single" selected={checkOutDate} onSelect={setCheckOutDate} disabled={d => d < (checkInDate || new Date())} initialFocus className="p-3 pointer-events-auto" />
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {selectedRoom && checkInDate && checkOutDate && checkOutDate > checkInDate && (
        <div className="rounded-md bg-muted p-3 text-sm">
          <span className="font-medium">{differenceInDays(checkOutDate, checkInDate)} night(s)</span> × LKR {rooms.find((r: any) => r.number === selectedRoom)?.rate}/night = <span className="font-semibold">LKR {(differenceInDays(checkOutDate, checkInDate) * (rooms.find((r: any) => r.number === selectedRoom)?.rate || 0)).toLocaleString()}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="advancePayment">Advance Payment (LKR)</Label>
          <Input id="advancePayment" type="number" min="0" step="0.01" placeholder="Amount collected" value={advancePayment} onChange={e => setAdvancePayment(e.target.value)} className="mt-1.5" />
        </div>
        <div>
          <Label htmlFor="notes">Notes</Label>
          <Textarea id="notes" placeholder="Special requests, preferences..." value={notes} onChange={e => setNotes(e.target.value)} className="mt-1.5" rows={1} />
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button variant="outline" onClick={() => { resetForm(); setNewResOpen(false); setEditOpen(false); }}>Cancel</Button>
        <Button onClick={handleSave} disabled={saving}>{editingRes ? 'Save Changes' : saving ? 'Creating...' : 'Create Reservation'}</Button>
      </div>
    </div>
  );

  const canEdit = (status: string) => status === 'confirmed' || status === 'checked-in';
  const canCancel = (status: string) => status === 'confirmed';

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Reservations</h1>
          <p className="text-muted-foreground">Manage bookings, check-ins, and check-outs</p>
        </div>
        <Dialog open={newResOpen} onOpenChange={(open) => { setNewResOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-2" />New Reservation</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[520px]">
            <DialogHeader>
              <DialogTitle>Create New Reservation</DialogTitle>
            </DialogHeader>
            {formContent}
          </DialogContent>
        </Dialog>
      </div>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onOpenChange={(open) => { setEditOpen(open); if (!open) resetForm(); }}>
        <DialogContent className="sm:max-w-[520px]">
          <DialogHeader>
            <DialogTitle>Edit Reservation {editingRes?.id}</DialogTitle>
          </DialogHeader>
          {formContent}
        </DialogContent>
      </Dialog>

      {/* Check-In Workflow Dialog */}
      <Dialog open={checkInOpen} onOpenChange={setCheckInOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <LogIn className="h-5 w-5 text-emerald-600" /> Check-In Workflow
            </DialogTitle>
          </DialogHeader>
          {checkInRes && (
            <div className="space-y-5">
              {/* Guest summary */}
              <div className="rounded-lg bg-muted p-3 space-y-1 text-sm">
                <p className="font-semibold">{checkInRes.guestName}</p>
                <p className="text-muted-foreground">Room {checkInRes.roomNumber} ({checkInRes.roomType}) · {checkInRes.checkIn} → {checkInRes.checkOut}</p>
                <p className="text-muted-foreground">Balance: LKR {(checkInRes.totalAmount - checkInRes.paidAmount).toLocaleString()} / LKR {checkInRes.totalAmount.toLocaleString()}</p>
              </div>

              {/* Step 1: ID Verification */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Shield className="h-4 w-4 text-primary" />
                  <span>Step 1: ID Verification</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>ID Type</Label>
                    <Select value={idType} onValueChange={setIdType}>
                      <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="passport">Passport</SelectItem>
                        <SelectItem value="drivers_license">Driver's License</SelectItem>
                        <SelectItem value="national_id">National ID</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Document Number *</Label>
                    <Input placeholder="e.g. AB1234567" value={idNumber} onChange={e => setIdNumber(e.target.value)} className="mt-1.5" />
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="idVerified" checked={idVerified} onCheckedChange={(v) => setIdVerified(v === true)} />
                  <label htmlFor="idVerified" className="text-sm cursor-pointer">
                    I have verified the guest's identity matches the document
                  </label>
                </div>
              </div>

              {/* Step 2: Key Card */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <KeyRound className="h-4 w-4 text-primary" />
                  <span>Step 2: Key Card Assignment</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <Label>Key Card Number</Label>
                    <div className="flex gap-2 mt-1.5">
                      <Input value={keyCardNumber} onChange={e => setKeyCardNumber(e.target.value)} />
                      <Button variant="outline" size="sm" onClick={() => setKeyCardNumber(generateKeyCard())} className="shrink-0">
                        Regenerate
                      </Button>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="extraKey" checked={extraKeyCard} onCheckedChange={(v) => setExtraKeyCard(v === true)} />
                  <label htmlFor="extraKey" className="text-sm cursor-pointer">Issue extra key card</label>
                </div>
              </div>

              {/* Notes */}
              <div>
                <Label>Check-in Notes</Label>
                <Textarea placeholder="Room preferences confirmed, special requests..." value={checkInNotes} onChange={e => setCheckInNotes(e.target.value)} className="mt-1.5" rows={2} />
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setCheckInOpen(false)}>Cancel</Button>
                <Button onClick={handleCheckInSubmit} className="gap-1">
                  <LogIn className="h-4 w-4" /> Complete Check-In
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Check-Out Workflow Dialog */}
      <Dialog open={checkOutOpen} onOpenChange={setCheckOutOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <LogOut className="h-5 w-5 text-blue-600" /> Check-Out Workflow
            </DialogTitle>
          </DialogHeader>
          {checkOutRes && (
            <div className="space-y-5">
              {/* Guest summary */}
              <div className="rounded-lg bg-muted p-3 space-y-1 text-sm">
                <p className="font-semibold">{checkOutRes.guestName}</p>
                <p className="text-muted-foreground">Room {checkOutRes.roomNumber} ({checkOutRes.roomType}) · {checkOutRes.checkIn} → {checkOutRes.checkOut}</p>
              </div>

              {/* Balance */}
              {checkOutRes.paidAmount < checkOutRes.totalAmount && (
                <div className="rounded-lg border-2 border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-3 text-sm">
                  <div className="flex items-center gap-2 font-semibold text-amber-700 dark:text-amber-400 mb-1">
                    <CreditCard className="h-4 w-4" /> Outstanding Balance
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <p className="text-muted-foreground">Total</p>
                      <p className="font-semibold">LKR {checkOutRes.totalAmount.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Paid</p>
                      <p className="font-semibold">LKR {checkOutRes.paidAmount.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Due</p>
                      <p className="font-semibold text-amber-700 dark:text-amber-400">LKR {(checkOutRes.totalAmount - checkOutRes.paidAmount).toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Checklist */}
              <div className="space-y-3">
                <p className="text-sm font-semibold">Departure Checklist</p>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox id="keyReturn" checked={keyReturned} onCheckedChange={(v) => setKeyReturned(v === true)} />
                    <label htmlFor="keyReturn" className="text-sm cursor-pointer">Key card(s) returned *</label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="minibar" checked={minibarChecked} onCheckedChange={(v) => setMinibarChecked(v === true)} />
                    <label htmlFor="minibar" className="text-sm cursor-pointer">Minibar checked & charges posted</label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="roomInspect" checked={roomInspected} onCheckedChange={(v) => setRoomInspected(v === true)} />
                    <label htmlFor="roomInspect" className="text-sm cursor-pointer">Room inspected (no damage)</label>
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div>
                <Label>Check-out Notes</Label>
                <Textarea placeholder="Feedback, damage notes, late checkout fee..." value={checkOutNotes} onChange={e => setCheckOutNotes(e.target.value)} className="mt-1.5" rows={2} />
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setCheckOutOpen(false)}>Cancel</Button>
                <Button onClick={handleCheckOutSubmit} className="gap-1">
                  <LogOut className="h-4 w-4" /> Complete Check-Out
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by guest, room, or ID..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[160px]"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="confirmed">Confirmed</SelectItem>
            <SelectItem value="checked-in">Checked In</SelectItem>
            <SelectItem value="checked-out">Checked Out</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-muted-foreground">
                  <th className="p-3 font-medium">ID</th>
                  <th className="p-3 font-medium">Guest</th>
                  <th className="p-3 font-medium">Room</th>
                  <th className="p-3 font-medium">Check-in</th>
                  <th className="p-3 font-medium">Check-out</th>
                  <th className="p-3 font-medium">Status</th>
                  <th className="p-3 font-medium">Payment</th>
                  <th className="p-3 font-medium">Amount</th>
                  <th className="p-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(r => (
                  <tr key={r.id} className="data-table-row">
                    <td className="p-3 font-mono text-xs">{r.id}</td>
                    <td className="p-3">
                      <div>
                        <p className="font-medium">{r.guestName}</p>
                        <p className="text-xs text-muted-foreground">{r.guestEmail}</p>
                      </div>
                    </td>
                    <td className="p-3">{r.roomNumber} <span className="text-xs text-muted-foreground capitalize">({r.roomType})</span></td>
                    <td className="p-3">{r.checkIn}</td>
                    <td className="p-3">{r.checkOut}</td>
                    <td className="p-3">
                      <span className={`status-badge ${statusColors[r.status]}`}>{r.status}</span>
                    </td>
                    <td className="p-3">
                      <Badge variant={paymentColors[r.paymentStatus]} className="text-xs">{r.paymentStatus}</Badge>
                    </td>
                    <td className="p-3 font-medium">LKR {r.totalAmount.toLocaleString()}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-1">
                        {r.status === 'confirmed' && (
                          <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => openCheckIn(r)}>
                            <LogIn className="h-3 w-3 mr-1" />Check In
                          </Button>
                        )}
                        {r.status === 'checked-in' && (
                          <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => openCheckOut(r)}>
                            <LogOut className="h-3 w-3 mr-1" />Check Out
                          </Button>
                        )}
                        {canEdit(r.status) && (
                          <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => openEdit(r)} title="Edit">
                            <Pencil className="h-3 w-3" />
                          </Button>
                        )}
                        {canCancel(r.status) && (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive hover:text-destructive" title="Cancel">
                                <XCircle className="h-3 w-3" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Cancel Reservation {r.id}?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will cancel the reservation for <strong>{r.guestName}</strong> in room {r.roomNumber}. This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Keep Reservation</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleCancel(r.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                  Cancel Reservation
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        )}
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button size="sm" variant="ghost" className="h-7 w-7 p-0"><Eye className="h-3 w-3" /></Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Reservation {r.id}</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-3 text-sm">
                              <div className="grid grid-cols-2 gap-2">
                                <div><span className="text-muted-foreground">Guest:</span> {r.guestName}</div>
                                <div><span className="text-muted-foreground">Email:</span> {r.guestEmail}</div>
                                <div><span className="text-muted-foreground">Phone:</span> {r.guestPhone}</div>
                                <div><span className="text-muted-foreground">Room:</span> {r.roomNumber} ({r.roomType})</div>
                                <div><span className="text-muted-foreground">Check-in:</span> {r.checkIn}</div>
                                <div><span className="text-muted-foreground">Check-out:</span> {r.checkOut}</div>
                                <div><span className="text-muted-foreground">Total:</span> LKR {r.totalAmount.toLocaleString()}</div>
                                <div><span className="text-muted-foreground">Paid:</span> LKR {r.paidAmount.toLocaleString()}</div>
                              </div>
                              {r.notes && <div><span className="text-muted-foreground">Notes:</span> {r.notes}</div>}
                            </div>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
