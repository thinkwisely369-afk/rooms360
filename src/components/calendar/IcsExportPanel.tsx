import { useState, useMemo } from 'react';
import { format } from 'date-fns';
import { CalendarIcon, Download } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { Reservation } from '@/data/mockData';

interface IcsExportPanelProps {
  reservations: Reservation[];
}

interface ExportSettings {
  startDate?: Date;
  endDate?: Date;
  includeEmail: boolean;
  includePhone: boolean;
  includeNotes: boolean;
  includePayment: boolean;
  titleTemplate: string;
}

const DEFAULT_TEMPLATE = '{guestName} — Room {roomNumber}';

const escapeIcs = (value: string) =>
  value
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');

const toIcsDate = (dateStr: string) => dateStr.replace(/-/g, '');

const renderTitle = (template: string, res: Reservation) =>
  template
    .replace(/\{guestName\}/g, res.guestName)
    .replace(/\{roomNumber\}/g, res.roomNumber)
    .replace(/\{roomType\}/g, res.roomType)
    .replace(/\{status\}/g, res.status)
    .replace(/\{id\}/g, res.id);

export default function IcsExportPanel({ reservations }: IcsExportPanelProps) {
  const [settings, setSettings] = useState<ExportSettings>({
    includeEmail: true,
    includePhone: true,
    includeNotes: false,
    includePayment: false,
    titleTemplate: DEFAULT_TEMPLATE,
  });

  const filtered = useMemo(() => {
    return reservations.filter((r) => {
      if (r.status === 'cancelled') return false;
      if (settings.startDate && r.checkOut < format(settings.startDate, 'yyyy-MM-dd')) return false;
      if (settings.endDate && r.checkIn > format(settings.endDate, 'yyyy-MM-dd')) return false;
      return true;
    });
  }, [reservations, settings.startDate, settings.endDate]);

  const buildIcs = () => {
    const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const lines: string[] = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Hotel PMS//Reservations Export//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
    ];

    filtered.forEach((res) => {
      const descParts: string[] = [];
      if (settings.includeEmail && res.guestEmail) descParts.push(`Email: ${res.guestEmail}`);
      if (settings.includePhone && res.guestPhone) descParts.push(`Phone: ${res.guestPhone}`);
      if (settings.includePayment) {
        descParts.push(`Payment: ${res.paymentStatus} (${res.paidAmount}/${res.totalAmount})`);
      }
      if (settings.includeNotes && res.notes) descParts.push(`Notes: ${res.notes}`);
      descParts.push(`Reservation: ${res.id}`);

      lines.push(
        'BEGIN:VEVENT',
        `UID:${res.id}@hotel-pms`,
        `DTSTAMP:${stamp}`,
        `DTSTART;VALUE=DATE:${toIcsDate(res.checkIn)}`,
        `DTEND;VALUE=DATE:${toIcsDate(res.checkOut)}`,
        `SUMMARY:${escapeIcs(renderTitle(settings.titleTemplate, res))}`,
        `DESCRIPTION:${escapeIcs(descParts.join('\n'))}`,
        `LOCATION:${escapeIcs(`Room ${res.roomNumber}`)}`,
        `STATUS:${res.status === 'confirmed' ? 'TENTATIVE' : 'CONFIRMED'}`,
        'END:VEVENT'
      );
    });

    lines.push('END:VCALENDAR');
    return lines.join('\r\n');
  };

  const handleExport = () => {
    if (filtered.length === 0) {
      toast.error('No reservations match the selected filters');
      return;
    }

    const ics = buildIcs();
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reservations-${format(new Date(), 'yyyy-MM-dd')}.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast.success(`Exported ${filtered.length} reservation${filtered.length === 1 ? '' : 's'} to .ics`);
  };

  const update = <K extends keyof ExportSettings>(key: K, value: ExportSettings[K]) =>
    setSettings((prev) => ({ ...prev, [key]: value }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Export to Calendar (.ics)</CardTitle>
        <CardDescription>
          Configure what gets exported, then download an .ics file you can import into Google
          Calendar, Apple Calendar, or Outlook.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Start date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    'w-full justify-start text-left font-normal',
                    !settings.startDate && 'text-muted-foreground'
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {settings.startDate ? format(settings.startDate, 'PPP') : 'Any'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={settings.startDate}
                  onSelect={(d) => update('startDate', d)}
                  initialFocus
                  className={cn('p-3 pointer-events-auto')}
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <Label>End date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    'w-full justify-start text-left font-normal',
                    !settings.endDate && 'text-muted-foreground'
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {settings.endDate ? format(settings.endDate, 'PPP') : 'Any'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={settings.endDate}
                  onSelect={(d) => update('endDate', d)}
                  initialFocus
                  className={cn('p-3 pointer-events-auto')}
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>

        {(settings.startDate || settings.endDate) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              update('startDate', undefined);
              update('endDate', undefined);
            }}
          >
            Clear date range
          </Button>
        )}

        <div className="space-y-3">
          <Label className="text-sm font-medium">Guest details to include</Label>
          {[
            { key: 'includeEmail' as const, label: 'Guest email' },
            { key: 'includePhone' as const, label: 'Guest phone' },
            { key: 'includePayment' as const, label: 'Payment status & amounts' },
            { key: 'includeNotes' as const, label: 'Reservation notes' },
          ].map((item) => (
            <div key={item.key} className="flex items-center justify-between">
              <Label htmlFor={item.key} className="font-normal text-sm cursor-pointer">
                {item.label}
              </Label>
              <Switch
                id={item.key}
                checked={settings[item.key]}
                onCheckedChange={(v) => update(item.key, v)}
              />
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <Label htmlFor="title-template">Event title format</Label>
          <Input
            id="title-template"
            value={settings.titleTemplate}
            onChange={(e) => update('titleTemplate', e.target.value)}
            placeholder={DEFAULT_TEMPLATE}
          />
          <p className="text-xs text-muted-foreground">
            Tokens: <code>{'{guestName}'}</code>, <code>{'{roomNumber}'}</code>,{' '}
            <code>{'{roomType}'}</code>, <code>{'{status}'}</code>, <code>{'{id}'}</code>
          </p>
          {filtered[0] && (
            <p className="text-xs text-muted-foreground">
              Preview: <span className="font-medium text-foreground">
                {renderTitle(settings.titleTemplate || DEFAULT_TEMPLATE, filtered[0])}
              </span>
            </p>
          )}
        </div>

        <div className="flex items-center justify-between border-t pt-4">
          <p className="text-sm text-muted-foreground">
            {filtered.length} reservation{filtered.length === 1 ? '' : 's'} will be exported
          </p>
          <Button onClick={handleExport} disabled={filtered.length === 0}>
            <Download className="mr-2 h-4 w-4" />
            Download .ics
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
