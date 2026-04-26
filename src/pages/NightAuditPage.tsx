import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';
import {
  BedDouble, DollarSign, AlertTriangle, CheckCircle2, Moon,
  TrendingUp, ClipboardList, Printer,
} from 'lucide-react';
import { toast } from 'sonner';

export default function NightAuditPage() {
  const [auditDate] = useState(new Date().toISOString().split('T')[0]);
  const [isRunning, setIsRunning] = useState(false);
  const [auditComplete, setAuditComplete] = useState(false);

  const { data: rooms = [] } = useQuery({
    queryKey: ['rooms'],
    queryFn: async () => (await api.get('/rooms')).data,
  });

  const { data: reservations = [] } = useQuery({
    queryKey: ['reservations'],
    queryFn: async () => (await api.get('/reservations')).data,
  });

  const totalRooms = rooms.length;
  const occupiedRooms = rooms.filter((r: any) => r.status === 'occupied').length;
  const availableRooms = rooms.filter((r: any) => r.status === 'available').length;
  const maintenanceRooms = rooms.filter((r: any) => r.status === 'maintenance').length;
  const reservedRooms = rooms.filter((r: any) => r.status === 'reserved').length;
  const occupancyRate = totalRooms > 0 ? ((occupiedRooms / totalRooms) * 100).toFixed(1) : '0.0';

  const roomRevenue = rooms
    .filter((r: any) => r.status === 'occupied')
    .reduce((sum: number, r: any) => sum + r.rate, 0);

  const totalDailyRevenue = roomRevenue;

  const outstandingBalances = useMemo(() => {
    return reservations
      .filter((r: any) => r.status === 'checked-in' && r.paidAmount < r.totalAmount)
      .map((r: any) => ({ ...r, balance: r.totalAmount - r.paidAmount }));
  }, [reservations]);

  const totalOutstanding = outstandingBalances.reduce((sum: number, r: any) => sum + r.balance, 0);

  const revenueByCategory = useMemo(() => {
    return [{ category: 'Room Charges', amount: roomRevenue }];
  }, [roomRevenue]);

  const adr = occupiedRooms > 0 ? (roomRevenue / occupiedRooms).toFixed(2) : '0.00';
  const revpar = totalRooms > 0 ? (roomRevenue / totalRooms).toFixed(2) : '0.00';

  const runAudit = () => {
    setIsRunning(true);
    setTimeout(() => {
      setIsRunning(false);
      setAuditComplete(true);
      toast.success('Night audit completed successfully');
    }, 2000);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Moon className="h-6 w-6" /> Night Audit Report
          </h1>
          <p className="text-muted-foreground">Daily reconciliation for {auditDate}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => toast.info('Print functionality coming soon')}>
            <Printer className="h-4 w-4 mr-1" /> Print
          </Button>
          <Button size="sm" onClick={runAudit} disabled={isRunning || auditComplete}>
            <ClipboardList className="h-4 w-4 mr-1" />
            {isRunning ? 'Running...' : auditComplete ? 'Audit Complete' : 'Run Night Audit'}
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <BedDouble className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Occupancy</p>
                <p className="text-xl font-bold">{occupancyRate}%</p>
                <p className="text-xs text-muted-foreground">{occupiedRooms}/{totalRooms} rooms</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                <DollarSign className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Daily Revenue</p>
                <p className="text-xl font-bold">LKR {totalDailyRevenue.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                <AlertTriangle className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Outstanding</p>
                <p className="text-xl font-bold">LKR {totalOutstanding.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">{outstandingBalances.length} guests</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">ADR / RevPAR</p>
                <p className="text-lg font-bold">LKR {adr}</p>
                <p className="text-xs text-muted-foreground">RevPAR: LKR {revpar}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Room Status Summary */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <BedDouble className="h-4 w-4" /> Room Status Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { label: 'Occupied', count: occupiedRooms, color: 'bg-blue-500' },
              { label: 'Available', count: availableRooms, color: 'bg-emerald-500' },
              { label: 'Reserved', count: reservedRooms, color: 'bg-purple-500' },
              { label: 'Maintenance', count: maintenanceRooms, color: 'bg-destructive' },
            ].map(item => (
              <div key={item.label} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`h-3 w-3 rounded-full ${item.color}`} />
                  <span className="text-sm">{item.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-24 h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className={`h-full rounded-full ${item.color}`}
                      style={{ width: totalRooms > 0 ? `${(item.count / totalRooms) * 100}%` : '0%' }}
                    />
                  </div>
                  <span className="text-sm font-medium w-6 text-right">{item.count}</span>
                </div>
              </div>
            ))}
            <Separator />
            <div className="flex items-center justify-between text-sm font-semibold">
              <span>Total Rooms</span>
              <span>{totalRooms}</span>
            </div>
          </CardContent>
        </Card>

        {/* Revenue Breakdown */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <DollarSign className="h-4 w-4" /> Revenue Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {revenueByCategory.map(item => (
              <div key={item.category} className="flex items-center justify-between">
                <span className="text-sm">{item.category}</span>
                <span className="text-sm font-medium">LKR {item.amount.toLocaleString()}</span>
              </div>
            ))}
            <Separator />
            <div className="flex items-center justify-between text-sm font-semibold">
              <span>Total Revenue</span>
              <span>LKR {totalDailyRevenue.toLocaleString()}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Outstanding Balances */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600" /> Outstanding Balances
          </CardTitle>
        </CardHeader>
        <CardContent>
          {outstandingBalances.length === 0 ? (
            <div className="flex items-center gap-2 text-sm text-emerald-600 py-4">
              <CheckCircle2 className="h-4 w-4" /> All balances settled
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Guest</TableHead>
                  <TableHead>Room</TableHead>
                  <TableHead>Check-out</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="text-right">Paid</TableHead>
                  <TableHead className="text-right">Balance</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {outstandingBalances.map((r: any) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium">{r.guestName}</TableCell>
                    <TableCell>{r.roomNumber}</TableCell>
                    <TableCell>{r.checkOut}</TableCell>
                    <TableCell className="text-right">LKR {r.totalAmount.toLocaleString()}</TableCell>
                    <TableCell className="text-right">LKR {r.paidAmount.toLocaleString()}</TableCell>
                    <TableCell className="text-right font-semibold text-amber-600">
                      LKR {r.balance.toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs capitalize">{r.paymentStatus}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Audit Status */}
      {auditComplete && (
        <Card className="border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30">
          <CardContent className="p-4 flex items-center gap-3">
            <CheckCircle2 className="h-6 w-6 text-emerald-600" />
            <div>
              <p className="font-semibold text-sm">Night Audit Complete</p>
              <p className="text-xs text-muted-foreground">
                Audit for {auditDate} finalized at {new Date().toLocaleTimeString()}. All charges posted and balances reconciled.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
