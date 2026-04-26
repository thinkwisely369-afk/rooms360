import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Settings, CalendarDays, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

export default function SettingsPage() {
  const { user, updateUser } = useAuth();
  const [calendarEmail, setCalendarEmail] = useState(user?.calendarEmail ?? '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await api.put('/profile', { calendarEmail: calendarEmail.trim() || null });
      updateUser({ calendarEmail: data.calendarEmail });
      toast.success('Settings saved');
    } catch (err: any) {
      const msg = err?.response?.data?.errors?.calendarEmail?.[0]
        ?? err?.response?.data?.message
        ?? 'Failed to save settings';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Settings className="h-6 w-6" /> Settings
        </h1>
        <p className="text-muted-foreground">Configure your hotel's preferences</p>
      </div>

      <Card className="max-w-xl">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-primary" /> Google Calendar Integration
          </CardTitle>
          <CardDescription>
            Enter a Gmail address to receive new booking confirmations as Google Calendar events.
            HotelOS will email an <strong>.ics</strong> attachment whenever a reservation is created —
            Gmail auto-detects it and shows an "Add to Google Calendar" button.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="calendarEmail">Gmail Address</Label>
            <div className="flex gap-2 mt-1.5">
              <Input
                id="calendarEmail"
                type="email"
                placeholder="yourhotel@gmail.com"
                value={calendarEmail}
                onChange={e => setCalendarEmail(e.target.value)}
              />
              <Button onClick={handleSave} disabled={saving} className="shrink-0">
                {saving ? 'Saving...' : 'Save'}
              </Button>
            </div>
          </div>

          {user?.calendarEmail && (
            <p className="flex items-center gap-1.5 text-sm text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              Active — booking confirmations sent to <strong>{user.calendarEmail}</strong>
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
