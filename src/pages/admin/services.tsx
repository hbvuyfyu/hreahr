import { useState } from "react";
import {
  useListServices, useCreateService, useUpdateService, useDeleteService, useListCategories,
  getListServicesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout/admin-layout";
import { Plus, Pencil, Trash2, ImageIcon, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";

type ServiceForm = {
  name: string; description: string; imageUrl: string; price: string;
  categoryId: string; isFeatured: boolean; isVisible: boolean;
};

const emptyForm: ServiceForm = { name: "", description: "", imageUrl: "", price: "", categoryId: "", isFeatured: false, isVisible: true };

export default function AdminServices() {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<ServiceForm>(emptyForm);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data, isLoading } = useListServices({ search: search || undefined, limit: 50 });
  const { data: categories } = useListCategories();
  const createService = useCreateService();
  const updateService = useUpdateService();
  const deleteService = useDeleteService();

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getListServicesQueryKey() });

  const openCreate = () => { setEditId(null); setForm(emptyForm); setOpen(true); };
  const openEdit = (s: any) => {
    setEditId(s.id);
    setForm({ name: s.name, description: s.description || "", imageUrl: s.imageUrl || "", price: String(s.price), categoryId: s.categoryId ? String(s.categoryId) : "", isFeatured: s.isFeatured, isVisible: s.isVisible });
    setOpen(true);
  };

  const handleSave = () => {
    const payload = {
      name: form.name,
      description: form.description || undefined,
      imageUrl: form.imageUrl || undefined,
      price: Number(form.price),
      categoryId: form.categoryId ? Number(form.categoryId) : undefined,
      isFeatured: form.isFeatured,
      isVisible: form.isVisible,
    };

    if (editId) {
      updateService.mutate({ id: editId, data: payload }, {
        onSuccess: () => { invalidate(); setOpen(false); toast({ title: "تم تحديث الخدمة" }); },
        onError: () => toast({ variant: "destructive", title: "حدث خطأ" }),
      });
    } else {
      createService.mutate({ data: payload as any }, {
        onSuccess: () => { invalidate(); setOpen(false); toast({ title: "تم إضافة الخدمة" }); },
        onError: () => toast({ variant: "destructive", title: "حدث خطأ" }),
      });
    }
  };

  const handleDelete = (id: number) => {
    if (!confirm("هل أنت متأكد من حذف هذه الخدمة؟")) return;
    deleteService.mutate({ id }, {
      onSuccess: () => { invalidate(); toast({ title: "تم حذف الخدمة" }); },
      onError: () => toast({ variant: "destructive", title: "حدث خطأ" }),
    });
  };

  return (
    <AdminLayout>
      <div>
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white mb-1">الخدمات</h1>
            <p className="text-muted-foreground">إدارة خدمات المنصة</p>
          </div>
          <Button data-testid="button-add-service" onClick={openCreate} className="bg-primary hover:bg-primary/90">
            <Plus className="w-4 h-4 ml-2" /> إضافة خدمة
          </Button>
        </div>

        <div className="relative mb-6 max-w-md">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input data-testid="input-search" value={search} onChange={e => setSearch(e.target.value)} placeholder="بحث..." className="pr-10 bg-white/5 border-white/10 text-white placeholder:text-white/30" />
        </div>

        <div className="bg-card border border-white/5 rounded-2xl overflow-hidden">
          {isLoading ? (
            <div className="p-6 space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>
          ) : (
            <div className="divide-y divide-white/5">
              {data?.services.map(svc => (
                <div key={svc.id} data-testid={`row-service-${svc.id}`} className="flex items-center gap-4 px-6 py-4 hover:bg-white/3 transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-white/5 overflow-hidden flex items-center justify-center flex-shrink-0">
                    {svc.imageUrl ? <img src={svc.imageUrl} alt={svc.name} className="w-full h-full object-cover" /> : <ImageIcon className="w-4 h-4 text-white/20" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{svc.name}</p>
                    <p className="text-xs text-muted-foreground">{svc.description?.slice(0, 60)}</p>
                  </div>
                  <span className="text-sm font-bold text-primary">${svc.price}</span>
                  <span className={`text-xs px-2 py-1 rounded-full ${svc.isVisible ? "bg-green-500/20 text-green-300" : "bg-gray-500/20 text-gray-400"}`}>{svc.isVisible ? "مرئي" : "مخفي"}</span>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" data-testid={`button-edit-${svc.id}`} onClick={() => openEdit(svc)}><Pencil className="w-4 h-4" /></Button>
                    <Button variant="ghost" size="sm" data-testid={`button-delete-${svc.id}`} onClick={() => handleDelete(svc.id)} className="text-red-400 hover:text-red-300"><Trash2 className="w-4 h-4" /></Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-card border-white/10 text-white max-w-lg" dir="rtl">
          <DialogHeader>
            <DialogTitle>{editId ? "تعديل الخدمة" : "إضافة خدمة جديدة"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>اسم الخدمة *</Label>
              <Input data-testid="input-service-name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="mt-1 bg-white/5 border-white/10 text-white" />
            </div>
            <div>
              <Label>الوصف</Label>
              <Input data-testid="input-service-description" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="mt-1 bg-white/5 border-white/10 text-white" />
            </div>
            <div>
              <Label>رابط الصورة</Label>
              <Input data-testid="input-service-image-url" value={form.imageUrl} onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))} className="mt-1 bg-white/5 border-white/10 text-white" dir="ltr" />
            </div>
            <div>
              <Label>السعر (USD) *</Label>
              <Input data-testid="input-service-price" type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} className="mt-1 bg-white/5 border-white/10 text-white" dir="ltr" />
            </div>
            <div>
              <Label>القسم</Label>
              <Select value={form.categoryId} onValueChange={v => setForm(f => ({ ...f, categoryId: v }))}>
                <SelectTrigger data-testid="select-category" className="mt-1 bg-white/5 border-white/10 text-white">
                  <SelectValue placeholder="اختر قسم" />
                </SelectTrigger>
                <SelectContent>
                  {categories?.map(c => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Switch data-testid="switch-featured" checked={form.isFeatured} onCheckedChange={v => setForm(f => ({ ...f, isFeatured: v }))} />
                <Label>مميزة</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch data-testid="switch-visible" checked={form.isVisible} onCheckedChange={v => setForm(f => ({ ...f, isVisible: v }))} />
                <Label>مرئية</Label>
              </div>
            </div>
          </div>
          <DialogFooter className="flex gap-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>إلغاء</Button>
            <Button data-testid="button-save-service" onClick={handleSave} disabled={createService.isPending || updateService.isPending} className="bg-primary hover:bg-primary/90">
              {editId ? "حفظ التعديلات" : "إضافة الخدمة"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
