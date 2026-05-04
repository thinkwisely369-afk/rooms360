import { useQuery } from '@tanstack/react-query';
import api from './api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, BedDouble, DollarSign, BarChart3 } from 'lucide-react';

const COLORS = ['hsl(221, 83%, 53%)', 'hsl(142, 71%, 45%)', 'hsl(38, 92%, 50%)', 'hsl(280, 67%, 60%)', 'hsl(199, 89%, 48%)', 'hsl(0, 0%, 60%)'];

export default function AnalyticsPage() {
  const { data: analyticsData, isLoading } = useQuery({
    queryKey: ['advanced-analytics'],
    queryFn: async () => (await api.get('/analytics')).data,
  });

  if (isLoading || !analyticsData) return <div className="p-8 text-center text-muted-foreground">Loading analytics...</div>;

  const { occupancyRate, adr, revpar, totalRevenue, monthlyOccupancy, revenueBySource, dailyRevenue, roomTypePerformance } = analyticsData;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-muted-foreground">Manager's view — key performance indicators</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Occupancy Rate', value: `${occupancyRate}%`, icon: BedDouble, desc: 'Current period' },
          { label: 'ADR', value: `LKR ${Number(adr).toFixed(2)}`, icon: DollarSign, desc: 'Average Daily Rate' },
          { label: 'RevPAR', value: `LKR ${Number(revpar).toFixed(2)}`, icon: BarChart3, desc: 'Revenue per Available Room' },
          { label: 'Total Revenue', value: `LKR ${Number(totalRevenue).toLocaleString()}`, icon: TrendingUp, desc: 'This month' },
        ].map(kpi => (
          <Card key={kpi.label} className="metric-card">
            <CardContent className="p-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                  <kpi.icon className="h-4 w-4 text-primary" />
                </div>
              </div>
              <p className="text-2xl font-bold">{kpi.value}</p>
              <p className="text-sm text-muted-foreground">{kpi.label}</p>
              <p className="text-xs text-muted-foreground">{kpi.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Daily Revenue */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Daily Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={dailyRevenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 20%, 90%)" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v: number) => [`LKR ${v.toLocaleString()}`, 'Revenue']} />
                <Bar dataKey="revenue" fill="hsl(221, 83%, 53%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Monthly Occupancy */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Monthly Occupancy Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={monthlyOccupancy}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 20%, 90%)" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} unit="%" />
                <Tooltip formatter={(v: number) => [`${v}%`, 'Occupancy']} />
                <Line type="monotone" dataKey="rate" stroke="hsl(221, 83%, 53%)" strokeWidth={2} dot={{ fill: 'hsl(221, 83%, 53%)' }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Revenue by Source */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Revenue by Source</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={revenueBySource} dataKey="value" nameKey="source" cx="50%" cy="50%" outerRadius={90} label={({ source, percent }) => `${source} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                  {revenueBySource.map((_: unknown, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v: number) => [`LKR ${v.toLocaleString()}`, 'Revenue']} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Room Type Performance */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Room Type Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="pb-2 font-medium">Type</th>
                    <th className="pb-2 font-medium text-right">Occupancy</th>
                    <th className="pb-2 font-medium text-right">ADR</th>
                    <th className="pb-2 font-medium text-right">Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {roomTypePerformance.map((r: any) => (
                    <tr key={r.type} className="data-table-row">
                      <td className="py-2.5 font-medium">{r.type}</td>
                      <td className="py-2.5 text-right">{r.occupancy}%</td>
                      <td className="py-2.5 text-right">LKR {r.adr}</td>
                      <td className="py-2.5 text-right font-medium">LKR {r.revenue.toLocaleString()}</td>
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
