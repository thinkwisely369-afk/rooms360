import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BedDouble, CalendarCheck, Users, DollarSign, TrendingUp, ArrowUpRight } from 'lucide-react';

export default function DashboardHome() {
  const { data: rooms = [] } = useQuery({
    queryKey: ['rooms'],
    queryFn: async () => (await api.get('/rooms')).data
  });

  const { data: reservations = [] } = useQuery({
    queryKey: ['reservations'],
    queryFn: async () => (await api.get('/reservations')).data
  });

  const { data: analyticsData } = useQuery({
    queryKey: ['analytics'],
    queryFn: async () => (await api.get('/analytics')).data
  });

  if (!analyticsData) return <div className="p-8 text-center">Loading dashboard...</div>;

  const metrics = [
    { label: 'Occupancy Rate', value: `${analyticsData.occupancyRate}%`, icon: BedDouble, change: '+3.2%', color: 'text-primary' },
    { label: 'Today\'s Check-ins', value: '3', icon: CalendarCheck, change: '+1', color: 'text-primary' },
    { label: 'Total Guests', value: rooms.filter((r: any) => r.status === 'occupied').length.toString(), icon: Users, change: '', color: 'text-primary' },
    { label: 'Today\'s Revenue', value: `LKR ${analyticsData.dailyRevenue[analyticsData.dailyRevenue.length - 1].revenue.toLocaleString()}`, icon: DollarSign, change: '+12%', color: 'text-primary' },
  ];

  const occupiedRooms = rooms.filter((r: any) => r.status === 'occupied');
  const upcomingCheckins = reservations.filter((r: any) => r.status === 'confirmed').slice(0, 5);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Overview of your hotel operations</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map(m => (
          <Card key={m.label} className="metric-card">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                  <m.icon className={`h-4 w-4 ${m.color}`} />
                </div>
                {m.change && (
                  <span className="flex items-center text-xs font-medium text-emerald-600">
                    <TrendingUp className="h-3 w-3 mr-0.5" />{m.change}
                  </span>
                )}
              </div>
              <p className="text-2xl font-bold">{m.value}</p>
              <p className="text-sm text-muted-foreground">{m.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Room Status Summary */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Room Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: 'Available', count: rooms.filter(r => r.status === 'available').length, cls: 'status-available' },
                { label: 'Occupied', count: rooms.filter(r => r.status === 'occupied').length, cls: 'status-occupied' },
                { label: 'Reserved', count: rooms.filter(r => r.status === 'reserved').length, cls: 'status-reserved' },
                { label: 'Maintenance', count: rooms.filter(r => r.status === 'maintenance').length, cls: 'status-maintenance' },
              ].map(s => (
                <div key={s.label} className="flex items-center justify-between rounded-lg border p-3">
                  <div className="flex items-center gap-2">
                    <span className={`status-badge ${s.cls} whitespace-nowrap text-[11px] sm:text-xs`}>{s.label}</span>
                  </div>
                  <span className="text-xl font-bold">{s.count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Upcoming Check-ins */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Upcoming Check-ins</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {upcomingCheckins.map(r => (
                <div key={r.id} className="flex flex-col sm:flex-row sm:items-center justify-between rounded-lg border p-3 gap-2 sm:gap-0">
                  <div>
                    <p className="font-medium text-sm">{r.guestName}</p>
                    <p className="text-xs text-muted-foreground">Room {r.roomNumber} · {r.checkIn}</p>
                  </div>
                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    <Badge variant={r.paymentStatus === 'paid' ? 'default' : r.paymentStatus === 'partial' ? 'secondary' : 'destructive'} className="text-xs">
                      {r.paymentStatus}
                    </Badge>
                    <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Currently Occupied */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Currently Occupied Rooms</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="pb-2 font-medium">Room</th>
                    <th className="pb-2 font-medium">Guest</th>
                    <th className="pb-2 font-medium">Type</th>
                    <th className="pb-2 font-medium">Check-in</th>
                    <th className="pb-2 font-medium">Check-out</th>
                    <th className="pb-2 font-medium">Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {occupiedRooms.map(room => (
                    <tr key={room.id} className="data-table-row">
                      <td className="py-2.5 font-medium">{room.number}</td>
                      <td className="py-2.5">{room.guest}</td>
                      <td className="py-2.5 capitalize">{room.type}</td>
                      <td className="py-2.5">{room.checkIn}</td>
                      <td className="py-2.5">{room.checkOut}</td>
                      <td className="py-2.5">LKR {room.rate}/night</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
