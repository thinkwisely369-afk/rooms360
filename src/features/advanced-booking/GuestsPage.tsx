import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from './api';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Search, Star, Mail, Phone, Globe } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

export default function GuestsPage() {
  const [search, setSearch] = useState('');

  const { data: guests = [], isLoading } = useQuery({
    queryKey: ['advanced-guests'],
    queryFn: async () => (await api.get('/guests')).data,
  });

  if (isLoading) return <div className="p-8 text-center text-muted-foreground">Loading guests...</div>;

  const filtered = guests.filter((g: any) =>
    !search || g.name.toLowerCase().includes(search.toLowerCase()) || g.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Guest Profiles</h1>
        <p className="text-muted-foreground">CRM — track guest history and preferences</p>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search guests..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((guest: any) => (
          <Dialog key={guest.id}>
            <DialogTrigger asChild>
              <Card className="cursor-pointer transition-all hover:shadow-md hover:border-primary/30">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-sm">
                      {guest.name.split(' ').map((n: string) => n[0]).join('')}
                    </div>
                    {guest.vip && (
                      <Badge className="bg-amber-100 text-amber-700 border-amber-200 text-xs">
                        <Star className="h-3 w-3 mr-0.5" />VIP
                      </Badge>
                    )}
                  </div>
                  <h3 className="font-semibold">{guest.name}</h3>
                  <p className="text-xs text-muted-foreground mb-3">{guest.email}</p>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-muted-foreground">Visits</span>
                      <p className="font-semibold">{guest.visits}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Total Spent</span>
                      <p className="font-semibold">LKR {guest.totalSpent.toLocaleString()}</p>
                    </div>
                  </div>
                  {guest.preferences && guest.preferences.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {guest.preferences.slice(0, 2).map((p: any) => (
                        <Badge key={p} variant="secondary" className="text-[10px]">{p}</Badge>
                      ))}
                      {guest.preferences.length > 2 && (
                        <Badge variant="secondary" className="text-[10px]">+{guest.preferences.length - 2}</Badge>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  {guest.name}
                  {guest.vip && <Badge className="bg-amber-100 text-amber-700 text-xs"><Star className="h-3 w-3 mr-0.5" />VIP</Badge>}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center gap-2"><Mail className="h-4 w-4 text-muted-foreground" />{guest.email}</div>
                  <div className="flex items-center gap-2"><Phone className="h-4 w-4 text-muted-foreground" />{guest.phone}</div>
                  <div className="flex items-center gap-2"><Globe className="h-4 w-4 text-muted-foreground" />{guest.nationality}</div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-lg border p-3 text-center">
                    <p className="text-lg font-bold">{guest.visits}</p>
                    <p className="text-xs text-muted-foreground">Visits</p>
                  </div>
                  <div className="rounded-lg border p-3 text-center">
                    <p className="text-lg font-bold">LKR {guest.totalSpent.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">Spent</p>
                  </div>
                  <div className="rounded-lg border p-3 text-center">
                    <p className="text-sm font-bold truncate">{guest.lastVisit || 'N/A'}</p>
                    <p className="text-xs text-muted-foreground">Last Visit</p>
                  </div>
                </div>
                {guest.preferences && guest.preferences.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-2">Preferences</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {guest.preferences.map((p: any) => <Badge key={p} variant="secondary">{p}</Badge>)}
                    </div>
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
        ))}
      </div>
    </div>
  );
}
