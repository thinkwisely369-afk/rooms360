import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import LogoCropDialog from '@/components/LogoCropDialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, Trash2, Upload, FileDown, MessageCircle, ImageIcon, ClipboardList, Eye, UtensilsCrossed } from 'lucide-react';
import { toast } from 'sonner';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

type LineCategory = 'room' | 'meal' | 'addon' | 'other';

interface Line {
  id: string;
  category: LineCategory;
  description: string;
  quantity: number;
  unitPrice: number;
}

const categoryLabels: Record<LineCategory, string> = {
  room: 'Room Charge',
  meal: 'Meal Charge',
  addon: 'Add-on',
  other: 'Other',
};

const newLine = (category: LineCategory, description = '', unitPrice = 0): Line => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  category,
  description,
  quantity: 1,
  unitPrice,
});

export default function InvoiceBuilderPage() {
  const { user, uploadLogo, removeLogo: removeLogoFromServer } = useAuth();

  const { data: reservations = [] } = useQuery({
    queryKey: ['reservations'],
    queryFn: async () => (await api.get('/reservations')).data,
  });

  const { data: mealPlans = [] } = useQuery<{ id: string; name: string; description: string | null; price: number }[]>({
    queryKey: ['meal-plans'],
    queryFn: async () => (await api.get('/meal-plans')).data,
  });

  const [mealPickerOpen, setMealPickerOpen] = useState(false);

  // Hotel info — seeded from the registered hotel profile
  const [hotelName, setHotelName] = useState(user?.hotelName ?? '');
  const [hotelAddress, setHotelAddress] = useState('');
  const [hotelPhone, setHotelPhone] = useState('');
  const [hotelEmail, setHotelEmail] = useState('');

  // logoDisplayUrl shown in the UI; logoForPdf is a data URL safe for jsPDF
  const [logoDisplayUrl, setLogoDisplayUrl] = useState<string | null>(user?.logoUrl ? user.logoUrl + '?v=1' : null);
  const [logoForPdf, setLogoForPdf] = useState<string | null>(null);
  const [cropOpen, setCropOpen] = useState(false);

  // On mount: if user already has a server logo, load it for both display and jsPDF
  useEffect(() => {
    if (user?.logoUrl) {
      const url = user.logoUrl + '?v=1';
      setLogoDisplayUrl(url);
      fetch(url)
        .then(r => r.blob())
        .then(blob => blobToDataUrl(blob))
        .then(dataUrl => { setLogoForPdf(dataUrl); })
        .catch(() => {});
    }
  }, []);

  // Customer
  const [customerName, setCustomerName] = useState('');
  const [roomNumber, setRoomNumber] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState(`INV-${Date.now().toString().slice(-6)}`);
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);

  // Charges
  const [lines, setLines] = useState<Line[]>([]);

  // Service charge & tax & advance payment
  const [serviceChargePct, setServiceChargePct] = useState('10');
  const [taxPct, setTaxPct] = useState('8');
  const [paidAmount, setPaidAmount] = useState('0');

  const subtotal = useMemo(
    () => lines.reduce((sum, l) => sum + l.quantity * l.unitPrice, 0),
    [lines]
  );
  const serviceCharge = useMemo(
    () => (subtotal * (parseFloat(serviceChargePct) || 0)) / 100,
    [subtotal, serviceChargePct]
  );
  const tax = useMemo(
    () => ((subtotal + serviceCharge) * (parseFloat(taxPct) || 0)) / 100,
    [subtotal, serviceCharge, taxPct]
  );
  const grandTotal = subtotal + serviceCharge + tax;
  const balanceDue = grandTotal - (parseFloat(paidAmount) || 0);

  const updateLine = (id: string, patch: Partial<Line>) => {
    setLines(prev => prev.map(l => (l.id === id ? { ...l, ...patch } : l)));
  };
  const removeLine = (id: string) => setLines(prev => prev.filter(l => l.id !== id));
  const addLine = (category: LineCategory) => setLines(prev => [...prev, newLine(category)]);

  const addMealFromPlan = (plan: { name: string; description: string | null; price: number }) => {
    setLines(prev => [...prev, newLine('meal', plan.name + (plan.description ? ` (${plan.description})` : ''), plan.price)]);
    setMealPickerOpen(false);
  };

  const loadFromReservation = (reservationId: string) => {
    const res = reservations.find((r: any) => r.id === reservationId);
    if (!res) return;
    const checkIn = new Date(res.checkIn);
    const checkOut = new Date(res.checkOut);
    const nights = Math.max(
      1,
      Math.round((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24))
    );
    const nightlyRate = Math.round((res.totalAmount / nights) * 100) / 100;
    const roomTypeLabel = res.roomType.charAt(0).toUpperCase() + res.roomType.slice(1);

    setCustomerName(res.guestName);
    setRoomNumber(res.roomNumber);
    setWhatsappNumber(res.guestPhone);
    setInvoiceNumber(`INV-${res.id}-${Date.now().toString().slice(-4)}`);
    setInvoiceDate(new Date().toISOString().split('T')[0]);
    setLines([
      {
        ...newLine('room', `${roomTypeLabel} Room — ${nights} night${nights > 1 ? 's' : ''}`, nightlyRate),
        quantity: nights,
      },
    ]);
    setPaidAmount(res.paidAmount ? res.paidAmount.toString() : '0');
    toast.success(`Loaded reservation ${res.id} — ${res.guestName}`);
  };


  const handleLogoSave = async (blob: Blob, previewUrl: string) => {
    setLogoDisplayUrl(previewUrl);
    const dataUrl = await blobToDataUrl(blob);
    setLogoForPdf(dataUrl);
    const serverUrl = await uploadLogo(blob);
    if (serverUrl) setLogoDisplayUrl(serverUrl);
    toast.success('Logo saved');
  };

  const handleLogoRemove = async () => {
    setLogoDisplayUrl(null);
    setLogoForPdf(null);
    await removeLogoFromServer();
    toast.success('Logo removed');
  };

  const buildPdf = (): jsPDF => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 40;
    let y = margin;

    // Logo
    if (logoForPdf) {
      try {
        doc.addImage(logoForPdf, 'WEBP', margin, y, 70, 70);
      } catch {
        // ignore
      }
    }

    // Hotel name + info (right side)
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.text(hotelName, pageWidth - margin, y + 18, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(110);
    doc.text(hotelAddress, pageWidth - margin, y + 34, { align: 'right' });
    doc.text(`${hotelPhone}  •  ${hotelEmail}`, pageWidth - margin, y + 48, { align: 'right' });
    doc.setTextColor(0);

    y += 90;
    doc.setDrawColor(220);
    doc.line(margin, y, pageWidth - margin, y);
    y += 20;

    // Invoice meta
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('INVOICE', margin, y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`Invoice #: ${invoiceNumber}`, pageWidth - margin, y - 6, { align: 'right' });
    doc.text(`Date: ${invoiceDate}`, pageWidth - margin, y + 8, { align: 'right' });

    y += 24;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('Bill To:', margin, y);
    doc.setFont('helvetica', 'normal');
    y += 14;
    doc.text(customerName || '—', margin, y);
    if (roomNumber) {
      y += 12;
      doc.text(`Room ${roomNumber}`, margin, y);
    }
    if (whatsappNumber) {
      y += 12;
      doc.text(`WhatsApp: ${whatsappNumber}`, margin, y);
    }

    y += 20;

    // Line items table
    autoTable(doc, {
      startY: y,
      head: [['Category', 'Description', 'Qty', 'Unit Price', 'Total']],
      body: lines.map(l => [
        categoryLabels[l.category],
        l.description || '—',
        l.quantity.toString(),
        `LKR ${l.unitPrice.toFixed(2)}`,
        `LKR ${(l.quantity * l.unitPrice).toFixed(2)}`,
      ]),
      styles: { fontSize: 9, cellPadding: 6 },
      headStyles: { fillColor: [33, 37, 41], textColor: 255 },
      columnStyles: {
        2: { halign: 'right' },
        3: { halign: 'right' },
        4: { halign: 'right' },
      },
      margin: { left: margin, right: margin },
    });

    // Totals
    // @ts-expect-error lastAutoTable is added by jspdf-autotable
    const finalY: number = doc.lastAutoTable.finalY + 16;
    const labelX = pageWidth - margin - 140;
    const valueX = pageWidth - margin;
    let ty = finalY;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Subtotal', labelX, ty);
    doc.text(`LKR ${subtotal.toFixed(2)}`, valueX, ty, { align: 'right' });
    ty += 14;
    doc.text(`Service Charge (${serviceChargePct || 0}%)`, labelX, ty);
    doc.text(`LKR ${serviceCharge.toFixed(2)}`, valueX, ty, { align: 'right' });
    ty += 14;
    doc.text(`Tax (${taxPct || 0}%)`, labelX, ty);
    doc.text(`LKR ${tax.toFixed(2)}`, valueX, ty, { align: 'right' });
    ty += 8;
    doc.setDrawColor(180);
    doc.line(labelX, ty, valueX, ty);
    ty += 14;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('Grand Total', labelX, ty);
    doc.text(`LKR ${grandTotal.toFixed(2)}`, valueX, ty, { align: 'right' });

    const numPaid = parseFloat(paidAmount) || 0;
    if (numPaid > 0) {
      ty += 14;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(34, 139, 34); // green
      doc.text('Advance Paid', labelX, ty);
      doc.text(`- LKR ${numPaid.toFixed(2)}`, valueX, ty, { align: 'right' });
      doc.setTextColor(0);

      ty += 14;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(190, 80, 0); // amber
      doc.text('Balance Due', labelX, ty);
      doc.text(`LKR ${Math.max(0, balanceDue).toFixed(2)}`, valueX, ty, { align: 'right' });
      doc.setTextColor(0);
    }

    // Footer
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9);
    doc.setTextColor(130);
    doc.text(
      'Thank you for staying with us. We look forward to welcoming you again.',
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 30,
      { align: 'center' }
    );

    return doc;
  };

  const downloadPdf = () => {
    if (!customerName.trim()) {
      toast.error('Please enter the customer name');
      return;
    }
    const doc = buildPdf();
    doc.save(`${invoiceNumber}-${customerName.replace(/\s+/g, '_')}.pdf`);
    toast.success('Invoice downloaded');
  };

  const shareOnWhatsApp = () => {
    if (!customerName.trim()) {
      toast.error('Please enter the customer name');
      return;
    }
    const cleaned = whatsappNumber.replace(/[^\d]/g, '');
    if (cleaned.length < 8) {
      toast.error('Enter a valid WhatsApp number with country code');
      return;
    }

    // Trigger PDF download so user can attach in WhatsApp
    const doc = buildPdf();
    doc.save(`${invoiceNumber}-${customerName.replace(/\s+/g, '_')}.pdf`);

    const lineSummary = lines
      .map(l => `• ${l.description || categoryLabels[l.category]} — LKR ${(l.quantity * l.unitPrice).toFixed(2)}`)
      .join('\n');

    const message =
      `Hello ${customerName},\n\n` +
      `Thank you for staying at *${hotelName}*.\n` +
      `Please find your invoice details below:\n\n` +
      `*Invoice #:* ${invoiceNumber}\n` +
      `*Date:* ${invoiceDate}\n` +
      (roomNumber ? `*Room:* ${roomNumber}\n` : '') +
      `\n*Charges:*\n${lineSummary}\n\n` +
      `Subtotal: LKR ${subtotal.toFixed(2)}\n` +
      `Service Charge (${serviceChargePct}%): LKR ${serviceCharge.toFixed(2)}\n` +
      `Tax (${taxPct}%): LKR ${tax.toFixed(2)}\n` +
      `*Grand Total: LKR ${grandTotal.toFixed(2)}*\n` +
      ((parseFloat(paidAmount) || 0) > 0 
        ? `Advance Paid: - LKR ${(parseFloat(paidAmount) || 0).toFixed(2)}\n*Balance Due: LKR ${Math.max(0, balanceDue).toFixed(2)}*\n\n` 
        : '\n') +
      `The full PDF invoice has been downloaded — please attach it to this chat.\n\n` +
      `We hope to welcome you again soon!`;

    const url = `https://wa.me/${cleaned}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    toast.success('WhatsApp opened — attach the downloaded PDF');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Invoice Builder</h1>
          <p className="text-muted-foreground">Create a branded invoice and share it via WhatsApp</p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={downloadPdf}>
            <FileDown className="h-4 w-4 mr-1" /> Download PDF
          </Button>
          <Button size="sm" onClick={shareOnWhatsApp} className="bg-[#25D366] hover:bg-[#1da851] text-white">
            <MessageCircle className="h-4 w-4 mr-1" /> Send via WhatsApp
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Hotel info */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Hotel Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-4">
                <div className="h-20 w-20 rounded-lg border-2 border-dashed border-border flex items-center justify-center overflow-hidden bg-muted/30 shrink-0">
                  {logoDisplayUrl ? (
                    <img src={logoDisplayUrl} alt="Hotel logo" className="h-full w-full object-contain" />
                  ) : (
                    <ImageIcon className="h-6 w-6 text-muted-foreground" />
                  )}
                </div>
                <div className="space-y-2">
                  <Button size="sm" variant="outline" onClick={() => setCropOpen(true)}>
                    <Upload className="h-4 w-4 mr-1" /> {logoDisplayUrl ? 'Change Logo' : 'Upload Logo'}
                  </Button>
                  {logoDisplayUrl && (
                    <Button size="sm" variant="ghost" onClick={handleLogoRemove}>
                      Remove
                    </Button>
                  )}
                </div>
              </div>
              <LogoCropDialog
                open={cropOpen}
                onClose={() => setCropOpen(false)}
                onSave={handleLogoSave}
              />
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Hotel Name</Label>
                  <Input value={hotelName} onChange={e => setHotelName(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label>Phone</Label>
                  <Input value={hotelPhone} onChange={e => setHotelPhone(e.target.value)} />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <Label>Address</Label>
                  <Input value={hotelAddress} onChange={e => setHotelAddress(e.target.value)} />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <Label>Email</Label>
                  <Input value={hotelEmail} onChange={e => setHotelEmail(e.target.value)} />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Customer */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Customer & Invoice</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1.5 p-3 rounded-lg border border-dashed bg-muted/30">
                <Label className="flex items-center gap-1.5">
                  <ClipboardList className="h-3.5 w-3.5" /> Auto-fill from reservation
                </Label>
                <Select onValueChange={loadFromReservation}>
                  <SelectTrigger className="bg-background">
                    <SelectValue placeholder="Select a reservation to auto-fill customer & charges" />
                  </SelectTrigger>
                  <SelectContent>
                    {reservations.map((r: any) => (
                      <SelectItem key={r.id} value={r.id}>
                        {r.id} — {r.guestName} · Room {r.roomNumber} · {r.checkIn} → {r.checkOut}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Loads guest details, WhatsApp number, and a room charge line based on nights stayed.
                </p>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Customer Name *</Label>
                  <Input
                    placeholder="e.g. Sarah Johnson"
                    value={customerName}
                    onChange={e => setCustomerName(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label>Room Number</Label>
                  <Input
                    placeholder="e.g. 205"
                    value={roomNumber}
                    onChange={e => setRoomNumber(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label>WhatsApp Number (with country code)</Label>
                  <Input
                    placeholder="e.g. +1 555 123 4567"
                    value={whatsappNumber}
                    onChange={e => setWhatsappNumber(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label>Invoice Number</Label>
                  <Input value={invoiceNumber} onChange={e => setInvoiceNumber(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label>Invoice Date</Label>
                  <Input type="date" value={invoiceDate} onChange={e => setInvoiceDate(e.target.value)} />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Line items */}
          <Card>
            <CardHeader className="pb-3 flex-row items-center justify-between space-y-0">
              <CardTitle className="text-base">Charges</CardTitle>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => addLine('room')}>
                  <Plus className="h-3.5 w-3.5 mr-1" /> Room
                </Button>
                <Button size="sm" variant="outline" onClick={() => setMealPickerOpen(true)}>
                  <Plus className="h-3.5 w-3.5 mr-1" /> Meal
                </Button>
                <Button size="sm" variant="outline" onClick={() => addLine('addon')}>
                  <Plus className="h-3.5 w-3.5 mr-1" /> Add-on
                </Button>
                <Button size="sm" variant="outline" onClick={() => addLine('other')}>
                  <Plus className="h-3.5 w-3.5 mr-1" /> Other
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {lines.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-6">
                  No charges yet. Add a room, meal, or add-on charge above.
                </p>
              )}
              {lines.map(line => (
                <div
                  key={line.id}
                  className="grid grid-cols-12 gap-2 items-end p-3 border rounded-lg bg-card"
                >
                  <div className="col-span-12 sm:col-span-3 space-y-1">
                    <Label className="text-xs">Category</Label>
                    <Select
                      value={line.category}
                      onValueChange={(v: LineCategory) => updateLine(line.id, { category: v })}
                    >
                      <SelectTrigger className="h-9">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="room">Room Charge</SelectItem>
                        <SelectItem value="meal">Meal Charge</SelectItem>
                        <SelectItem value="addon">Add-on</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="col-span-12 sm:col-span-4 space-y-1">
                    <Label className="text-xs">Description</Label>
                    <Input
                      className="h-9"
                      placeholder="e.g. Deluxe Room — 2 nights"
                      value={line.description}
                      onChange={e => updateLine(line.id, { description: e.target.value })}
                    />
                  </div>
                  <div className="col-span-4 sm:col-span-2 space-y-1">
                    <Label className="text-xs">Qty</Label>
                    <Input
                      className="h-9"
                      type="number"
                      min="1"
                      value={line.quantity}
                      onChange={e => updateLine(line.id, { quantity: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="col-span-6 sm:col-span-2 space-y-1">
                    <Label className="text-xs">Unit Price</Label>
                    <Input
                      className="h-9"
                      type="number"
                      min="0"
                      step="0.01"
                      value={line.unitPrice}
                      onChange={e => updateLine(line.id, { unitPrice: parseFloat(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="col-span-2 sm:col-span-1 flex justify-end">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => removeLine(line.id)}
                      className="h-9 w-9 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Summary sidebar */}
        <div className="space-y-4">
          <Card className="sticky top-4">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1">
                <Label className="text-xs">Service Charge (%)</Label>
                <Input
                  type="number"
                  min="0"
                  step="0.1"
                  value={serviceChargePct}
                  onChange={e => setServiceChargePct(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Tax (%)</Label>
                <Input
                  type="number"
                  min="0"
                  step="0.1"
                  value={taxPct}
                  onChange={e => setTaxPct(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Advance / Paid (LKR)</Label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={paidAmount}
                  onChange={e => setPaidAmount(e.target.value)}
                />
              </div>
              <Separator />
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">LKR {subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Service Charge</span>
                  <span className="font-medium">LKR {serviceCharge.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tax</span>
                  <span className="font-medium">LKR {tax.toFixed(2)}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-base font-bold">
                  <span>Grand Total</span>
                  <span>LKR {grandTotal.toFixed(2)}</span>
                </div>
                {(parseFloat(paidAmount) || 0) > 0 && (
                  <>
                    <div className="flex justify-between text-green-600 dark:text-green-400 mt-1">
                      <span>Advance Paid</span>
                      <span>- LKR {(parseFloat(paidAmount) || 0).toFixed(2)}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between text-base font-bold text-amber-600 dark:text-amber-400">
                      <span>Balance Due</span>
                      <span>LKR {Math.max(0, balanceDue).toFixed(2)}</span>
                    </div>
                  </>
                )}
              </div>
              <Separator />
              <Button className="w-full" variant="outline" onClick={downloadPdf}>
                <FileDown className="h-4 w-4 mr-1" /> Download PDF
              </Button>
              <Button
                className="w-full bg-[#25D366] hover:bg-[#1da851] text-white"
                onClick={shareOnWhatsApp}
              >
                <MessageCircle className="h-4 w-4 mr-1" /> Send via WhatsApp
              </Button>
              <p className="text-xs text-muted-foreground">
                WhatsApp opens with a pre-filled message. The PDF downloads automatically — attach it to the chat.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Meal Plan Picker Dialog */}
      <Dialog open={mealPickerOpen} onOpenChange={setMealPickerOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UtensilsCrossed className="h-4 w-4" /> Add Meal Charge
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 pt-1">
            {mealPlans.length > 0 ? (
              <>
                <p className="text-sm text-muted-foreground">Select a meal plan to add as a charge line:</p>
                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {mealPlans.map(plan => (
                    <button
                      key={plan.id}
                      onClick={() => addMealFromPlan(plan)}
                      className="w-full text-left p-3 rounded-lg border hover:bg-accent hover:border-primary transition-colors flex items-center justify-between gap-3 group"
                    >
                      <div>
                        <p className="font-medium text-sm">{plan.name}</p>
                        {plan.description && (
                          <p className="text-xs text-muted-foreground mt-0.5">{plan.description}</p>
                        )}
                      </div>
                      <span className="text-sm font-semibold shrink-0">LKR {plan.price.toFixed(2)}</span>
                    </button>
                  ))}
                </div>
                <div className="border-t pt-3">
                  <button
                    onClick={() => { addLine('meal'); setMealPickerOpen(false); }}
                    className="w-full text-left p-3 rounded-lg border border-dashed hover:bg-accent transition-colors flex items-center gap-2 text-sm text-muted-foreground"
                  >
                    <Plus className="h-4 w-4" /> Add custom meal charge
                  </button>
                </div>
              </>
            ) : (
              <div className="text-center py-6 text-muted-foreground">
                <UtensilsCrossed className="h-8 w-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm font-medium">No meal plans configured</p>
                <p className="text-xs mt-1">Go to Meal Plans to add packages, or add a custom charge below.</p>
                <Button
                  className="mt-4"
                  onClick={() => { addLine('meal'); setMealPickerOpen(false); }}
                >
                  <Plus className="h-4 w-4 mr-1" /> Add custom meal charge
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Live Invoice Preview */}
      <Card>
        <CardHeader className="pb-3 flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base flex items-center gap-2">
            <Eye className="h-4 w-4" /> Invoice Preview
          </CardTitle>
          <span className="text-xs text-muted-foreground">Updates as you type</span>
        </CardHeader>
        <CardContent>
          <div className="bg-white text-black rounded-lg p-10 shadow-inner border max-w-3xl mx-auto font-sans text-sm">

            {/* Header row: logo left, hotel info right */}
            <div className="flex items-start justify-between mb-8">
              <div>
                {logoDisplayUrl
                  ? <img src={logoDisplayUrl} alt="logo" className="h-16 w-auto object-contain" />
                  : <div className="h-16 w-16 rounded-lg border-2 border-dashed border-gray-200 flex items-center justify-center text-gray-300 text-xs">Logo</div>
                }
              </div>
              <div className="text-right">
                <h2 className="text-xl font-bold text-gray-900">{hotelName || <span className="text-gray-300">Hotel Name</span>}</h2>
                {hotelAddress && <p className="text-gray-500 text-xs mt-0.5">{hotelAddress}</p>}
                {(hotelPhone || hotelEmail) && (
                  <p className="text-gray-500 text-xs">{[hotelPhone, hotelEmail].filter(Boolean).join('  •  ')}</p>
                )}
              </div>
            </div>

            <div className="border-t border-gray-200 mb-6" />

            {/* Invoice title + Bill To + meta */}
            <div className="flex items-start justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-gray-900">INVOICE</h1>
                <div className="mt-4 space-y-0.5">
                  <p className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold">Bill To</p>
                  <p className="font-semibold text-gray-900">{customerName || <span className="text-gray-300">Guest Name</span>}</p>
                  {roomNumber && <p className="text-gray-500 text-xs">Room {roomNumber}</p>}
                  {whatsappNumber && <p className="text-gray-500 text-xs">WhatsApp: {whatsappNumber}</p>}
                </div>
              </div>
              <div className="text-right space-y-1.5 text-xs">
                <div className="flex items-center justify-end gap-4">
                  <span className="text-gray-400 font-medium uppercase tracking-wide">Invoice #</span>
                  <span className="font-semibold text-gray-800">{invoiceNumber}</span>
                </div>
                <div className="flex items-center justify-end gap-4">
                  <span className="text-gray-400 font-medium uppercase tracking-wide">Date</span>
                  <span className="font-semibold text-gray-800">{invoiceDate}</span>
                </div>
              </div>
            </div>

            {/* Line items table */}
            <table className="w-full text-sm mb-6 border-collapse">
              <thead>
                <tr className="bg-gray-900 text-white">
                  <th className="text-left px-4 py-2.5 text-xs font-medium rounded-tl-md">Category</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium">Description</th>
                  <th className="text-right px-4 py-2.5 text-xs font-medium">Qty</th>
                  <th className="text-right px-4 py-2.5 text-xs font-medium">Unit Price</th>
                  <th className="text-right px-4 py-2.5 text-xs font-medium rounded-tr-md">Total</th>
                </tr>
              </thead>
              <tbody>
                {lines.map((line, i) => (
                  <tr key={line.id} className={i % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                    <td className="px-4 py-2.5 text-gray-500 text-xs">{categoryLabels[line.category]}</td>
                    <td className="px-4 py-2.5 font-medium text-gray-800">{line.description || '—'}</td>
                    <td className="px-4 py-2.5 text-right text-gray-600">{line.quantity}</td>
                    <td className="px-4 py-2.5 text-right text-gray-600">LKR {line.unitPrice.toFixed(2)}</td>
                    <td className="px-4 py-2.5 text-right font-semibold text-gray-900">LKR {(line.quantity * line.unitPrice).toFixed(2)}</td>
                  </tr>
                ))}
                {lines.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-gray-300 text-xs">No charges added yet</td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Totals */}
            <div className="flex justify-end mb-10">
              <div className="w-64 space-y-2 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>LKR {subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Service Charge ({serviceChargePct || 0}%)</span>
                  <span>LKR {serviceCharge.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Tax ({taxPct || 0}%)</span>
                  <span>LKR {tax.toFixed(2)}</span>
                </div>
                <div className="border-t border-gray-300 pt-2.5 flex justify-between font-bold text-base text-gray-900">
                  <span>Grand Total</span>
                  <span>LKR {grandTotal.toFixed(2)}</span>
                </div>
                {(parseFloat(paidAmount) || 0) > 0 && (
                  <>
                    <div className="flex justify-between text-green-600 text-sm mt-2">
                      <span>Advance Paid</span>
                      <span>- LKR {(parseFloat(paidAmount) || 0).toFixed(2)}</span>
                    </div>
                    <div className="border-t border-gray-300 pt-2.5 mt-2 flex justify-between font-bold text-base text-amber-700">
                      <span>Balance Due</span>
                      <span>LKR {Math.max(0, balanceDue).toFixed(2)}</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-gray-200 pt-4 text-center text-xs text-gray-400">
              Thank you for staying with us. We look forward to welcoming you again.
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
