import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sparkles, Wrench, Eye, CheckCircle2, AlertTriangle, Clock, BedDouble, User } from 'lucide-react';
import { toast } from 'sonner';

type HousekeepingStatus = 'clean' | 'dirty' | 'inspected';

const hkConfig: Record<HousekeepingStatus, { icon: typeof Sparkles; label: string; color: string; bgCard: string; border: string }> = {
  clean: { icon: Sparkles, label: 'Clean', color: 'text-emerald-600', bgCard: 'bg-emerald-50 dark:bg-emerald-950/30', border: 'border-emerald-200 dark:border-emerald-800' },
  dirty: { icon: Wrench, label: 'Dirty', color: 'text-amber-600', bgCard: 'bg-amber-50 dark:bg-amber-950/30', border: 'border-amber-200 dark:border-amber-800' },
  inspected: { icon: Eye, label: 'Inspected', color: 'text-blue-600', bgCard: 'bg-blue-50 dark:bg-blue-950/30', border: 'border-blue-200 dark:border-blue-800' },
};

const statusOrder: HousekeepingStatus[] = ['dirty', 'clean', 'inspected'];

export default function HousekeepingPage() {
  const queryClient = useQueryClient();
  const [filterHK, setFilterHK] = useState<string>('all');
  const [filterFloor, setFilterFloor] = useState<string>('all');

  const { data: rooms = [], isLoading } = useQuery({
    queryKey: ['rooms'],
    queryFn: async () => (await api.get('/rooms')).data,
  });

  const filtered = rooms.filter((r: any) => {
    if (filterHK !== 'all' && r.housekeeping !== filterHK) return false;
    if (filterFloor !== 'all' && r.floor.toString() !== filterFloor) return false;
    return true;
  });

  const floors = [...new Set(rooms.map((r: any) => r.floor))].sort();

  const counts = {
    dirty: rooms.filter((r: any) => r.housekeeping === 'dirty').length,
    clean: rooms.filter((r: any) => r.housekeeping === 'clean').length,
    inspected: rooms.filter((r: any) => r.housekeeping === 'inspected').length,
  };

  const updateStatus = async (room: any, newStatus: HousekeepingStatus) => {
    try {
      await api.put(`/rooms/${room.id}`, {
        number: room.number,
        floor: room.floor,
        type: room.type,
        status: room.status,
        housekeeping: newStatus,
        rate: room.rate,
      });
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
      toast.success(`Room ${room.number} marked as ${newStatus}`);
    } catch {
      toast.error('Failed to update housekeeping status');
    }
  };

  const getNextAction = (current: HousekeepingStatus): { label: string; next: HousekeepingStatus; icon: typeof CheckCircle2 } | null => {
    if (current === 'dirty') return { label: 'Mark Clean', next: 'clean', icon: CheckCircle2 };
    if (current === 'clean') return { label: 'Mark Inspected', next: 'inspected', icon: Eye };
    return null;
  };

  const sorted = [...filtered].sort((a: any, b: any) => statusOrder.indexOf(a.housekeeping) - statusOrder.indexOf(b.housekeeping));

  if (isLoading) return <div className="p-8 text-center text-muted-foreground">Loading rooms...</div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Housekeeping</h1>
          <p className="text-muted-foreground">Update room cleanliness status in real-time</p>
        </div>
        <div className="flex gap-2">
          <Select value={filterHK} onValueChange={setFilterHK}>
            <SelectTrigger className="w-[140px]"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="dirty">Dirty</SelectItem>
              <SelectItem value="clean">Clean</SelectItem>
              <SelectItem value="inspected">Inspected</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterFloor} onValueChange={setFilterFloor}>
            <SelectTrigger className="w-[120px]"><SelectValue placeholder="Floor" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Floors</SelectItem>
              {floors.map((f: any) => <SelectItem key={f} value={f.toString()}>Floor {f}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30">
          <CardContent className="p-4 flex items-center gap-3">
            <AlertTriangle className="h-8 w-8 text-amber-600" />
            <div>
              <p className="text-2xl font-bold">{counts.dirty}</p>
              <p className="text-xs text-muted-foreground">Needs Cleaning</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30">
          <CardContent className="p-4 flex items-center gap-3">
            <Clock className="h-8 w-8 text-emerald-600" />
            <div>
              <p className="text-2xl font-bold">{counts.clean}</p>
              <p className="text-xs text-muted-foreground">Awaiting Inspection</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/30">
          <CardContent className="p-4 flex items-center gap-3">
            <CheckCircle2 className="h-8 w-8 text-blue-600" />
            <div>
              <p className="text-2xl font-bold">{counts.inspected}</p>
              <p className="text-xs text-muted-foreground">Ready</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Room grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {sorted.map((room: any) => {
          const hk = hkConfig[room.housekeeping as HousekeepingStatus] ?? hkConfig.clean;
          const HkIcon = hk.icon;
          const action = getNextAction(room.housekeeping as HousekeepingStatus);

          return (
            <Card key={room.id} className={`border-2 ${hk.border} ${hk.bgCard} transition-all`}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <BedDouble className="h-4 w-4 text-muted-foreground" />
                    <span className="text-lg font-bold">{room.number}</span>
                  </div>
                  <Badge variant="outline" className={`text-xs ${hk.color} border-current`}>
                    <HkIcon className="h-3 w-3 mr-1" />{hk.label}
                  </Badge>
                </div>

                <div className="text-xs text-muted-foreground mb-1 capitalize">
                  Floor {room.floor} · {room.type} · {room.status}
                </div>

                {room.guest && (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
                    <User className="h-3 w-3" />{room.guest}
                  </div>
                )}

                <div className="flex gap-2 mt-3">
                  {action ? (
                    <Button
                      size="sm"
                      className="flex-1 text-xs"
                      onClick={() => updateStatus(room, action.next)}
                    >
                      <action.icon className="h-3 w-3 mr-1" />{action.label}
                    </Button>
                  ) : (
                    <Badge className="text-xs bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 border-0">
                      <CheckCircle2 className="h-3 w-3 mr-1" />Ready for Guests
                    </Badge>
                  )}
                  {room.housekeeping !== 'dirty' && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-xs"
                      onClick={() => updateStatus(room, 'dirty')}
                    >
                      Reset
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {sorted.length === 0 && !isLoading && (
        <div className="text-center py-16 text-muted-foreground">
          No rooms match the current filters.
        </div>
      )}
    </div>
  );
}
