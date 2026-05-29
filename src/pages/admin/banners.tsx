import { useState } from "react";
import { useListBanners, useCreateBanner, useUpdateBanner, useDeleteBanner, getListBannersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout/admin-layout";
import { Plus, Pencil, Trash2, ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

type BannerForm = { imageUrl: string; title: string; linkUrl: string; sortOrder: string; isActive: boolean };
const empty: BannerForm = { imageUrl: "", title: "", linkUrl: "", sortOrder: "0", isActive: true };

export default function AdminBanners() {
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<BannerForm>(empty);
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: banners, isLoading } = useListBanners();
  const create = useCreateBanner();
  const update = useUpdateBanner();
  const del = useDeleteBanner();

  const inv = () => qc.invalidateQueries({ queryKey: getListBannersQueryKey() });
  const openCreate = () => { setEditId(null); setForm(empty); setOpen(true); };
  const openEdit = (b: any) => { setEditId(b.id); setForm({ imageUrl: b.imageUrl, title: b.title || "", linkUrl: b.linkUrl || "", sortOrder: String(b.sortOrder), isActive: b.isActive }); setOpen(true); };

  const handleSave = () => {
    const payload = { imageUrl: form.imageUrl, title: form.title || undefined, linkUrl: form.linkUrl || undefined, sortOrder: Number(form.sortOrder), isActive: form.isActive };
    const opts = { onSuccess: () => { inv(); setOpen(false); toast({ title: "تم الحفظ" }); }, onError: () => toast({ variant: "destructive", title: "حدث خطأ" }) };
    editId ? update.mutate({ id: editId, data: payload }, opts) : create.mutate({ data: payload as any }, opts);
  };

  return (
    <AdminLayout>
      <div>
        <div className="flex items-center justify-between mb-8">
          <div><h1 className="text-2xl font-bold text-white mb-1">البنرات</h1><p className="text-muted-foreground">إدارة بنرات الصفحة الرئيسية</p></div>
          <Button data-testid="button-add-banner" onClick={openCreate} className="bg-primary hover:bg-primary/90"><Plus className="w-4 h-4 ml-2" />إضافة بنر</Button>
        </div>

        <div className="space-y-4">
          {isLoading ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />) : banners?.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground bg-card rounded-2xl border border-white/5"><ImageIcon className="w-10 h-10 mx-auto mb-3 opacity-30" /><p>لا توجد بنرات</p></div>
          ) : banners?.map(banner => (
            <div key={banner.id} data-testid={`card-banner-${banner.id}`} className="flex items-center gap-5 p-5 bg-card border border-white/5 rounded-2xl hover:border-white/10 transition-colors">
              <div className="w-32 h-20 rounded-xl overflow-hidden bg-white/5 flex-shrink-0">
                {banner.imageUrl ? <img src={banner.imageUrl} alt={banner.title || "banner"} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><ImageIcon className="w-6 h-6 text-white/20" /></div>}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-white">{banner.title || "بنر بدون عنوان"}</p>
                {banner.linkUrl && <p className="text-xs text-muted-foreground mt-0.5 truncate" dir="ltr">{banner.linkUrl}</p>}
                <span className={`mt-1 text-xs px-2 py-0.5 rounded-full inline-block ${banner.isActive ? "bg-green-500/20 text-green-300" : "bg-gray-500/20 text-gray-400"}`}>{banner.isActive ? "نشط" : "معطل"}</span>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" data-testid={`button-edit-${banner.id}`} onClick={() => openEdit(banner)}><Pencil className="w-4 h-4" /></Button>
                <Button variant="ghost" size="sm" data-testid={`button-delete-${banner.id}`} onClick={() => { if (confirm("حذف؟")) del.mutate({ id: banner.id }, { onSuccess: inv }); }} className="text-red-400 hover:text-red-300"><Trash2 className="w-4 h-4" /></Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-card border-white/10 text-white max-w-md" dir="rtl">
          <DialogHeader><DialogTitle>{editId ? "تعديل البنر" : "إضافة بنر"}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div><Label>رابط الصورة *</Label><Input data-testid="input-banner-image" value={form.imageUrl} onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))} className="mt-1 bg-white/5 border-white/10 text-white" dir="ltr" /></div>
            <div><Label>العنوان</Label><Input data-testid="input-banner-title" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="mt-1 bg-white/5 border-white/10 text-white" /></div>
            <div><Label>رابط الوجهة</Label><Input data-testid="input-banner-link" value={form.linkUrl} onChange={e => setForm(f => ({ ...f, linkUrl: e.target.value }))} className="mt-1 bg-white/5 border-white/10 text-white" dir="ltr" /></div>
            <div><Label>الترتيب</Label><Input data-testid="input-sort-order" type="number" value={form.sortOrder} onChange={e => setForm(f => ({ ...f, sortOrder: e.target.value }))} className="mt-1 bg-white/5 border-white/10 text-white" dir="ltr" /></div>
            <div className="flex items-center gap-2"><Switch data-testid="switch-active" checked={form.isActive} onCheckedChange={v => setForm(f => ({ ...f, isActive: v }))} /><Label>نشط</Label></div>
          </div>
          <DialogFooter className="flex gap-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>إلغاء</Button>
            <Button data-testid="button-save-banner" onClick={handleSave} disabled={create.isPending || update.isPending} className="bg-primary hover:bg-primary/90">{editId ? "حفظ" : "إضافة"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
