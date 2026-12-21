import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import DataTable from '@/components/common/DataTable';
import { createPlan, deletePlan, fetchPlans, updatePlan } from '@/Redux/Slices/PlanSlice';

const emptyForm = { name: '', price: '', durationDays: 30, isActive: true };

export default function Plans() {
  const dispatch = useDispatch();
  const { items, status } = useSelector((state) => state.plans);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    dispatch(fetchPlans());
  }, [dispatch]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (plan) => {
    setEditing(plan);
    setForm({
      name: plan.name,
      price: String(plan.price),
      durationDays: plan.durationDays,
      isActive: plan.isActive,
    });
    setDialogOpen(true);
  };

  const onSave = async () => {
    if (!form.name.trim() || form.price === '') {
      toast.error('Name and price are required');
      return;
    }
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      price: Number(form.price),
      durationDays: Number(form.durationDays),
      isActive: form.isActive,
    };
    const action = editing
      ? await dispatch(updatePlan({ id: editing.id, data: payload }))
      : await dispatch(createPlan(payload));
    setSaving(false);
    if (action.meta.requestStatus === 'fulfilled') {
      toast.success(editing ? 'Plan updated' : 'Plan created');
      setDialogOpen(false);
    } else {
      toast.error(action.payload);
    }
  };

  const onDelete = async () => {
    const action = await dispatch(deletePlan(deleting.id));
    if (action.meta.requestStatus === 'fulfilled') {
      toast.success('Plan deleted');
      setDeleting(null);
    } else {
      toast.error(action.payload);
    }
  };

  const columns = [
    { key: 'name', header: 'Name' },
    { key: 'price', header: 'Price', render: (row) => `$${Number(row.price).toFixed(2)}` },
    { key: 'durationDays', header: 'Duration', render: (row) => `${row.durationDays} days` },
    {
      key: 'isActive',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.isActive ? 'success' : 'secondary'}>
          {row.isActive ? 'Active' : 'Hidden'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex gap-1">
          <Button size="sm" variant="outline" onClick={() => openEdit(row)}>
            <Pencil className="h-3 w-3" />
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setDeleting(row)}>
            <Trash2 className="h-3 w-3 text-destructive" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Plans</h1>
        <Button onClick={openCreate}>Add plan</Button>
      </div>

      <Card>
        {status === 'loading' ? (
          <div className="p-6">
            <Skeleton className="h-40 w-full" />
          </div>
        ) : (
          <DataTable columns={columns} data={items} emptyMessage="No plans yet" />
        )}
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit plan' : 'Add plan'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-3">
            <div className="grid gap-1">
              <Label>Name</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1">
                <Label>Price (USD)</Label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                />
              </div>
              <div className="grid gap-1">
                <Label>Duration (days)</Label>
                <Input
                  type="number"
                  min="1"
                  value={form.durationDays}
                  onChange={(e) => setForm({ ...form, durationDays: e.target.value })}
                />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <Label>Visible in app</Label>
              <Switch
                checked={form.isActive}
                onCheckedChange={(isActive) => setForm({ ...form, isActive })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={onSave} disabled={saving}>
              {saving ? 'Saving…' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Delete plan?"
        description={deleting ? `This will permanently delete the plan "${deleting.name}".` : ''}
        onConfirm={onDelete}
      />
    </div>
  );
}
