import { useQuery } from '@tanstack/react-query';
import api from './api';
import { Card, CardContent } from '@/components/ui/card';
import { useMemo, useState, useCallback, useEffect, DragEvent } from 'react';
import { toast } from 'sonner';
import IcsExportPanel from './components/IcsExportPanel';

export default function CalendarPage() {
  const { data: rooms = [] } = useQuery({
    queryKey: ['advanced-rooms'],
    queryFn: async () => (await api.get('/rooms')).data,
  });

  const { data: reservationsData = [] } = useQuery({
    queryKey: ['advanced-reservations'],
    queryFn: async () => (await api.get('/reservations')).data,
  });

  const [reservationList, setReservationList] = useState<any[]>([]);
  const [draggedRes, setDraggedRes] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<{ room: string; date: string } | null>(null);

  useEffect(() => {
    if (reservationsData.length > 0) {
      setReservationList([...reservationsData]);
    }
  }, [reservationsData]);

  const days = useMemo(() => {
    const result = [];
    const start = new Date();
    start.setDate(start.getDate() - 3);
    for (let i = 0; i < 14; i++) {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      result.push(d);
    }
    return result;
  }, []);

  const sortedRooms = useMemo(() => [...rooms].sort((a: any, b: any) => a.number.localeCompare(b.number)), [rooms]);

  const getReservationForRoomDate = useCallback((roomNumber: string, dateStr: string) => {
    return reservationList.find(r => {
      if (r.roomNumber !== roomNumber) return false;
      return dateStr >= r.checkIn && dateStr < r.checkOut && (r.status === 'checked-in' || r.status === 'confirmed');
    });
  }, [reservationList]);

  const handleDragStart = (e: DragEvent, resId: string) => {
    setDraggedRes(resId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', resId);
  };

  const handleDragOver = (e: DragEvent, roomNumber: string, dateStr: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDropTarget({ room: roomNumber, date: dateStr });
  };

  const handleDragLeave = () => setDropTarget(null);
  const handleDragEnd = () => { setDraggedRes(null); setDropTarget(null); };

  const handleDrop = (e: DragEvent, targetRoom: string, targetDateStr: string) => {
    e.preventDefault();
    const resId = e.dataTransfer.getData('text/plain');
    setDraggedRes(null);
    setDropTarget(null);

    const res = reservationList.find(r => r.id === resId);
    if (!res) return;

    if (res.status !== 'confirmed') {
      toast.error('Only confirmed reservations can be moved');
      return;
    }

    const durationDays = Math.round(
      (new Date(res.checkOut).getTime() - new Date(res.checkIn).getTime()) / (1000 * 60 * 60 * 24)
    );
    const newCheckIn = targetDateStr;
    const newCheckOutDate = new Date(targetDateStr);
    newCheckOutDate.setDate(newCheckOutDate.getDate() + durationDays);
    const newCheckOut = newCheckOutDate.toISOString().split('T')[0];

    const hasConflict = reservationList.some(r => {
      if (r.id === resId || r.roomNumber !== targetRoom) return false;
      if (r.status === 'cancelled' || r.status === 'checked-out') return false;
      return newCheckIn < r.checkOut && newCheckOut > r.checkIn;
    });

    if (hasConflict) {
      toast.error('Cannot move: room is already booked for those dates');
      return;
    }

    const targetRoomData = rooms.find((r: any) => r.number === targetRoom);
    if (targetRoomData?.status === 'maintenance') {
      toast.error('Cannot move: room is under maintenance');
      return;
    }

    setReservationList(prev =>
      prev.map(r =>
        r.id === resId ? { ...r, roomNumber: targetRoom, checkIn: newCheckIn, checkOut: newCheckOut } : r
      )
    );
    toast.success(`Moved ${res.guestName} to Room ${targetRoom} (${newCheckIn})`);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Booking Calendar</h1>
        <p className="text-muted-foreground">Drag confirmed reservations to move between rooms and dates</p>
      </div>

      <div className="flex flex-wrap gap-4 text-xs">
        {[
          { label: 'Checked In', color: 'bg-blue-500' },
          { label: 'Confirmed (draggable)', color: 'bg-purple-500' },
          { label: 'Available', color: 'bg-emerald-100 border border-current' },
          { label: 'Maintenance', color: 'bg-red-200' },
        ].map(l => (
          <div key={l.label} className="flex items-center gap-1.5">
            <span className={`h-3 w-6 rounded-sm ${l.color}`} />
            <span className="text-muted-foreground">{l.label}</span>
          </div>
        ))}
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse min-w-[900px]">
              <thead>
                <tr>
                  <th className="sticky left-0 bg-card z-10 border-b border-r p-2 text-left font-medium text-muted-foreground w-20">Room</th>
                  {days.map(d => (
                    <th key={d.toISOString()} className="border-b p-2 text-center font-medium text-muted-foreground min-w-[80px]">
                      <div>{d.toLocaleDateString('en', { weekday: 'short' })}</div>
                      <div className="text-foreground">{d.getDate()}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sortedRooms.map((room: any) => (
                  <tr key={room.id}>
                    <td className="sticky left-0 bg-card z-10 border-b border-r p-2 font-medium">
                      <div>{room.number}</div>
                      <div className="text-muted-foreground capitalize">{room.type}</div>
                    </td>
                    {days.map(d => {
                      const dateStr = d.toISOString().split('T')[0];
                      const res = getReservationForRoomDate(room.number, dateStr);
                      const isMaintenanceRoom = room.status === 'maintenance';
                      const isDropHighlight = dropTarget?.room === room.number && dropTarget?.date === dateStr;

                      if (res) {
                        const isStart = dateStr === res.checkIn;
                        const isDraggable = res.status === 'confirmed';
                        const isDragging = draggedRes === res.id;

                        return (
                          <td
                            key={d.toISOString()}
                            className="border-b p-0.5"
                            onDragOver={(e) => handleDragOver(e, room.number, dateStr)}
                            onDragLeave={handleDragLeave}
                            onDrop={(e) => handleDrop(e, room.number, dateStr)}
                          >
                            <div
                              draggable={isDraggable}
                              onDragStart={isDraggable ? (e) => handleDragStart(e, res.id) : undefined}
                              onDragEnd={handleDragEnd}
                              className={`h-10 flex items-center justify-center rounded-sm transition-all ${
                                res.status === 'checked-in'
                                  ? 'bg-blue-500 text-primary-foreground cursor-not-allowed'
                                  : 'bg-purple-500 text-primary-foreground cursor-grab active:cursor-grabbing'
                              } ${isDragging ? 'opacity-40 scale-95' : 'hover:opacity-90'}`}
                              title={`${res.guestName} (${res.status})${isDraggable ? ' — drag to move' : ''}`}
                            >
                              {isStart && (
                                <span className="truncate px-1 text-[10px] font-medium">
                                  {res.guestName.split(' ')[0]}
                                </span>
                              )}
                            </div>
                          </td>
                        );
                      }

                      return (
                        <td
                          key={d.toISOString()}
                          className="border-b p-0.5"
                          onDragOver={(e) => handleDragOver(e, room.number, dateStr)}
                          onDragLeave={handleDragLeave}
                          onDrop={(e) => handleDrop(e, room.number, dateStr)}
                        >
                          <div
                            className={`h-10 rounded-sm transition-all ${
                              isMaintenanceRoom
                                ? 'bg-red-100'
                                : isDropHighlight
                                  ? 'bg-primary/20 ring-2 ring-primary/40'
                                  : 'bg-emerald-50'
                            }`}
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <IcsExportPanel reservations={reservationList} />
    </div>
  );
}
