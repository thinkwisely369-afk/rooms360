import { useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Building2, Users, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useState } from 'react';

export default function AdminHotelsPage() {
  const queryClient = useQueryClient();
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const { data: hotels = [], isLoading } = useQuery({
    queryKey: ['admin-hotels'],
    queryFn: async () => (await api.get('/admin/hotels')).data,
  });

  const { data: pending = [], isLoading: pendingLoading } = useQuery({
    queryKey: ['admin-pending'],
    queryFn: async () => (await api.get('/admin/pending')).data,
  });

  const handleApprove = async (id: string, hotelName: string) => {
    setActionLoading(id + '-approve');
    try {
      await api.post(`/admin/approve/${id}`);
      toast.success(`${hotelName} approved — credentials sent by email`);
      queryClient.invalidateQueries({ queryKey: ['admin-hotels'] });
      queryClient.invalidateQueries({ queryKey: ['admin-pending'] });
    } catch {
      toast.error('Failed to approve account');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id: string, hotelName: string) => {
    setActionLoading(id + '-reject');
    try {
      await api.post(`/admin/reject/${id}`);
      toast.success(`${hotelName} registration rejected`);
      queryClient.invalidateQueries({ queryKey: ['admin-hotels'] });
      queryClient.invalidateQueries({ queryKey: ['admin-pending'] });
    } catch {
      toast.error('Failed to reject account');
    } finally {
      setActionLoading(null);
    }
  };

  const statusBadge = (status: string) => {
    if (status === 'approved') return <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400 border-0 text-xs">Approved</Badge>;
    if (status === 'rejected') return <Badge variant="destructive" className="text-xs">Rejected</Badge>;
    return <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400 border-0 text-xs">Pending</Badge>;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Building2 className="h-6 w-6" /> Hotel Accounts
        </h1>
        <p className="text-muted-foreground">Manage registered hotel accounts and approve new registrations</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Building2 className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Accounts</p>
              <p className="text-2xl font-bold">{hotels.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
              <Clock className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Pending Approval</p>
              <p className="text-2xl font-bold">{pending.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
              <Users className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Approved</p>
              <p className="text-2xl font-bold">{hotels.filter((h: any) => h.status === 'approved').length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="pending">
        <TabsList>
          <TabsTrigger value="pending" className="gap-1.5">
            Pending Approval
            {pending.length > 0 && (
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-white">{pending.length}</span>
            )}
          </TabsTrigger>
          <TabsTrigger value="all">All Accounts</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="mt-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Clock className="h-4 w-4 text-amber-600" /> Pending Registrations
              </CardTitle>
            </CardHeader>
            <CardContent>
              {pendingLoading ? (
                <p className="text-sm text-muted-foreground py-4">Loading...</p>
              ) : pending.length === 0 ? (
                <div className="flex items-center gap-2 py-6 text-sm text-emerald-600">
                  <CheckCircle2 className="h-4 w-4" /> No pending registrations
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Hotel Name</TableHead>
                      <TableHead>Owner</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Registered</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pending.map((hotel: any) => (
                      <TableRow key={hotel.id}>
                        <TableCell className="font-medium">{hotel.hotelName || '—'}</TableCell>
                        <TableCell>{hotel.name}</TableCell>
                        <TableCell className="text-muted-foreground">{hotel.email}</TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {hotel.createdAt ? new Date(hotel.createdAt).toLocaleDateString() : '—'}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              size="sm"
                              className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700"
                              disabled={actionLoading === hotel.id + '-approve'}
                              onClick={() => handleApprove(hotel.id, hotel.hotelName)}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                              {actionLoading === hotel.id + '-approve' ? 'Approving...' : 'Approve'}
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              className="h-7 text-xs"
                              disabled={actionLoading === hotel.id + '-reject'}
                              onClick={() => handleReject(hotel.id, hotel.hotelName)}
                            >
                              <XCircle className="h-3.5 w-3.5 mr-1" />
                              {actionLoading === hotel.id + '-reject' ? 'Rejecting...' : 'Reject'}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="all" className="mt-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">All Registered Accounts</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <p className="text-sm text-muted-foreground py-4">Loading...</p>
              ) : hotels.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4">No accounts registered yet.</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Hotel Name</TableHead>
                      <TableHead>Owner</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Hotel ID</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Registered</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {hotels.map((hotel: any) => (
                      <TableRow key={hotel.id}>
                        <TableCell className="font-medium">{hotel.hotelName || '—'}</TableCell>
                        <TableCell>{hotel.name}</TableCell>
                        <TableCell className="text-muted-foreground">{hotel.email}</TableCell>
                        <TableCell className="font-mono text-xs">{hotel.hotelId || '—'}</TableCell>
                        <TableCell>{statusBadge(hotel.status)}</TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {hotel.createdAt ? new Date(hotel.createdAt).toLocaleDateString() : '—'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
