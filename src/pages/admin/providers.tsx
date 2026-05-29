import { useState } from "react";
import {
  useListProviders, useCreateProvider, useUpdateProvider, useDeleteProvider, useSyncProviderServices,
  getListProvidersQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout/admin-layout";
import { Plus, Pencil, Trash2, RefreshCw, Server } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

type ProvForm = { name: string; apiUrl: string; apiKey: string; defaultProfitMargin: string; isActive: boolean };
const empty: ProvForm = { name: "", apiUrl: "", apiKey: "", defaultProfitMargin: "20", isActive: true };

export default function AdminProviders() {
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<ProvForm>(empty);
  const [syncingId, setSyncingId] = useState<number | null>(null);
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: providers, isLoading } = useListProviders();
  const create = useCreateProvider();
  const update = useUpdateProvider();
  const del = useDeleteProvider();
  const sync = useSyncProviderServices();

  const inv = () => qc.invalidateQueries({ queryKey: getListProvidersQueryKey() });
  const openCreate = () => { setEditId(null); setForm(empty); setOpen(true); };
  const openEdit = (p: any) => { setEditId(p.id); setForm({ name: p.name, apiUrl: p.apiUrl, apiKey: "", defaultProfitMargin: String(p.defaultProfitMargin || 20), isActive: p.isActive }); setOpen(true); };

  const handleSave = () => {
    const payload = { name: form.name, apiUrl: form.apiUrl, apiKey: form.apiKey || undefined, defaultProfitMargin: Number(form.defaultProfitMargin), isActive: form.isActive };
    const opts = { onSuccess: () => { inv(); setOpen(false); toast({ title: "تم الحفظ" }); }, onError: () => toast({ variant: "destructive", title: "حدث خطأ" }) };
    editId ? update.mutate({ id: editId, data: payload }, opts) : create.mutate({ data: payload as any }, opts);
  };

  const handleSync = (id: number) => {
    setSyncingId(id);
    sync.mutate({ id }, {
      onSuccess: (data: any) => { toast({ title: `تم المزامنة: ${data.synced} خدمة` }); setSyncingId(null); },
      onError: () => { toast({ variant: "destructive", title: "فشلت المزامنة" }); setSyncingId(null); },
    });
  };

  return (
    <AdminLayout>
      <div>
        <div className="flex items-center justify-between mb-8">
          <div><h1 className="text-2xl font-bold text-white mb-1">مزودو الخدمة</h1><p className="text-muted-foreground">إدارة مزودي الخدمات الخارجيين</p></div>
          <Button data-testid="button-add-provider" onClick={openCreate} className="bg-primary hover:bg-primary/90"><Plus className="w-4 h-4 ml-2" />إضافة مزود</Button>
        </div>

        <div className="space-y-4">
          {isLoading ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />) : providers?.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground bg-card rounded-2xl border border-white/5"><Server className="w-10 h-10 mx-auto mb-3 opacity-30" /><p>لا توجد مزودون</p></div>
          ) : providers?.map(provider => (
            <div key={provider.id} data-testid={`card-provider-${provider.id}`} className="flex items-center gap-5 p-5 bg-card border border-white/5 rounded-2xl hover:border-white/10 transition-colors">
              <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center flex-shrink-0"><Server className="w-6 h-6" /></div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-white">{provider.name}</p>
                <p className="text-xs text-muted-foreground" dir="ltr">{provider.apiUrl}</p>
                {provider.lastSyncedAt && <p className="text-xs text-muted-foreground mt-0.5">آخر مزامنة: {new Date(provider.lastSyncedAt).toLocaleDateString("ar-SA")}</p>}
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-xs px-2 py-1 rounded-full ${provider.isActive ? "bg-green-500/20 text-green-300" : "bg-gray-500/20 text-gray-400"}`}>{provider.isActive ? "نشط" : "معطل"}</span>
                <Button variant="ghost" size="sm" data-testid={`button-sync-${provider.id}`} onClick={() => handleSync(provider.id)} disabled={syncingId === provider.id} className="text-blue-400 hover:text-blue-300"><RefreshCw className={`w-4 h-4 ${syncingId === provider.id ? "animate-spin" : ""}`} /></Button>
                <Button variant="ghost" size="sm" data-testid={`button-edit-${provider.id}`} onClick={() => openEdit(provider)}><Pencil className="w-4 h-4" /></Button>
                <Button variant="ghost" size="sm" data-testid={`button-delete-${provider.id}`} onClick={() => { if (confirm("حذف؟")) del.mutate({ id: provider.id }, { onSuccess: inv }); }} className="text-red-400 hover:text-red-300"><Trash2 className="w-4 h-4" /></Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-card border-white/10 text-white max-w-md" dir="rtl">
          <DialogHeader><DialogTitle>{editId ? "تعديل المزود" : "إضافة مزود جديد"}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div><Label>الاسم *</Label><Input data-testid="input-provider-name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="mt-1 bg-white/5 border-white/10 text-white" /></div>
            <div><Label>رابط الـ API *</Label><Input data-testid="input-api-url" value={form.apiUrl} onChange={e => setForm(f => ({ ...f, apiUrl: e.target.value }))} className="mt-1 bg-white/5 border-white/10 text-white" dir="ltr" /></div>
            <div><Label>مفتاح الـ API</Label><Input data-testid="input-api-key" type="password" value={form.apiKey} onChange={e => setForm(f => ({ ...f, apiKey: e.target.value }))} placeholder="أدخل مفتاح API جديد للتحديث" className="mt-1 bg-white/5 border-white/10 text-white" dir="ltr" /></div>
            <div><Label>هامش الربح الافتراضي (%)</Label><Input data-testid="input-margin" type="number" value={form.defaultProfitMargin} onChange={e => setForm(f => ({ ...f, defaultProfitMargin: e.target.value }))} className="mt-1 bg-white/5 border-white/10 text-white" dir="ltr" /></div>
            <div className="flex items-center gap-2"><Switch data-testid="switch-active" checked={form.isActive} onCheckedChange={v => setForm(f => ({ ...f, isActive: v }))} /><Label>نشط</Label></div>
          </div>
          <DialogFooter className="flex gap-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>إلغاء</Button>
            <Button data-testid="button-save-provider" onClick={handleSave} disabled={create.isPending || update.isPending} className="bg-primary hover:bg-primary/90">{editId ? "حفظ" : "إضافة"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
