import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import api from './api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { UtensilsCrossed, Plus, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface MealPlan {
  id: string;
  name: string;
  description: string | null;
  price: number;
}

const emptyForm = { name: '', description: '', price: '' };

export default function MealPlansPage() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<MealPlan | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const { data: plans = [], isLoading } = useQuery<MealPlan[]>({
    queryKey: ['advanced-meal-plans'],
    queryFn: async () => (await api.get('/meal-plans')).data,
  });

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (plan: MealPlan) => {
    setEditing(plan);
    setForm({ name: plan.name, description: plan.description ?? '', price: plan.price.toString() });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) { toast.error('Plan name is required'); return; }
    if (!form.price || isNaN(parseFloat(form.price))) { toast.error('Price is required'); return; }
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim() || null,
        price: parseFloat(form.price),
      };
      if (editing) {
        await api.put(`/meal-plans/${editing.id}`, payload);
        toast.success(`"${payload.name}" updated`);
      } else {
        await api.post('/meal-plans', payload);
        toast.success(`"${payload.name}" added`);
      }
      queryClient.invalidateQueries({ queryKey: ['advanced-meal-plans'] });
      setDialogOpen(false);
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (plan: MealPlan) => {
    try {
      await api.delete(`/meal-plans/${plan.id}`);
      toast.success(`"${plan.name}" deleted`);
      queryClient.invalidateQueries({ queryKey: ['advanced-meal-plans'] });
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Failed to delete');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <UtensilsCrossed className="h-6 w-6" /> Meal Plans
          </h1>
          <p className="text-muted-foreground">Define meal packages that can be added to guest invoices</p>
        </div>
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4 mr-1" /> Add Meal Plan
        </Button>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground py-8 text-center">Loading...</p>
      ) : plans.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center text-muted-foreground">
            <UtensilsCrossed className="h-10 w-10 mx-auto mb-3 opacity-30" />
            <p className="font-medium">No meal plans yet</p>
            <p className="text-sm mt-1">Add plans like "Full Board" or "Bed & Breakfast" to use in invoices.</p>
            <Button className="mt-4" onClick={openAdd}><Plus className="h-4 w-4 mr-1" /> Add Meal Plan</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {plans.map(plan => (
            <Card key={plan.id} className="group relative hover:shadow-md transition-shadow">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-base">{plan.name}</CardTitle>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                    <button
                      onClick={() => openEdit(plan)}
                      className="h-7 w-7 rounded flex items-center justify-center hover:bg-accent"
                      title="Edit"
                    >
                      <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
                    </button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <button
                          className="h-7 w-7 rounded flex items-center justify-center hover:bg-destructive/10"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5 text-destructive" />
                        </button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete "{plan.name}"?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This removes the meal plan. Existing invoices are not affected.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(plan)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {plan.description && (
                  <p className="text-sm text-muted-foreground mb-3">{plan.description}</p>
                )}
                <p className="text-lg font-bold">LKR {plan.price.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">per person / per day</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={open => { if (!open) setDialogOpen(false); }}>
        <DialogContent className="sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Meal Plan' : 'Add Meal Plan'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-1">
            <div className="space-y-1.5">
              <Label>Plan Name *</Label>
              <Input
                placeholder="e.g. Full Board, Bed & Breakfast"
                value={form.name}
                onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea
                placeholder="e.g. Breakfast, Lunch & Dinner included"
                value={form.description}
                onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                rows={2}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Price per Person / per Day (LKR) *</Label>
              <Input
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={form.price}
                onChange={e => setForm(p => ({ ...p, price: e.target.value }))}
              />
            </div>
          </div>
          <DialogFooter className="pt-2">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Plan'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
