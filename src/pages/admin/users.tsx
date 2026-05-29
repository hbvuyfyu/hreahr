import { useState } from "react";
import { useListUsers, useBlockUser, useUpdateUser } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getListUsersQueryKey } from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout/admin-layout";
import { motion } from "framer-motion";
import { Search, ShieldCheck, ShieldX, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

const roleLabels: Record<string, string> = { user: "مستخدم", admin: "مشرف", super_admin: "مدير عام" };

export default function AdminUsers() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useListUsers({ search: search || undefined });
  const blockUser = useBlockUser();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleBlock = (id: number, isBlocked: boolean) => {
    blockUser.mutate(
      { id, data: { isBlocked: !isBlocked } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListUsersQueryKey() });
          toast({ title: isBlocked ? "تم إلغاء حظر المستخدم" : "تم حظر المستخدم" });
        },
        onError: () => toast({ variant: "destructive", title: "حدث خطأ" }),
      }
    );
  };

  return (
    <AdminLayout>
      <div>
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white mb-1">المستخدمين</h1>
            <p className="text-muted-foreground">إدارة مستخدمي المنصة</p>
          </div>
        </div>

        <div className="relative mb-6 max-w-md">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            data-testid="input-search"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="ابحث باسم أو رقم الهاتف..."
            className="pr-10 bg-white/5 border-white/10 text-white placeholder:text-white/30"
          />
        </div>

        <div className="bg-card border border-white/5 rounded-2xl overflow-hidden">
          <div className="grid grid-cols-[auto_1fr_auto_auto_auto] gap-4 px-6 py-3 border-b border-white/5 text-sm text-muted-foreground font-medium">
            <span>#</span>
            <span>المستخدم</span>
            <span>الرصيد</span>
            <span>الدور</span>
            <span>الإجراء</span>
          </div>

          {isLoading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 rounded-xl" />)}
            </div>
          ) : data?.users.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <User className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p>لا توجد نتائج</p>
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {data?.users.map((user, i) => (
                <motion.div
                  key={user.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  data-testid={`row-user-${user.id}`}
                  className="grid grid-cols-[auto_1fr_auto_auto_auto] gap-4 px-6 py-4 items-center hover:bg-white/3 transition-colors"
                >
                  <span className="text-muted-foreground text-sm">{user.id}</span>
                  <div>
                    <p className="text-sm font-medium text-white">{user.name}</p>
                    <p className="text-xs text-muted-foreground">{user.phone}</p>
                  </div>
                  <span className="text-sm text-white font-mono">${Number(user.walletBalance).toFixed(2)}</span>
                  <Badge variant={user.role === "super_admin" ? "default" : user.role === "admin" ? "secondary" : "outline"}>
                    {roleLabels[user.role] ?? user.role}
                  </Badge>
                  <Button
                    data-testid={`button-block-${user.id}`}
                    variant="ghost"
                    size="sm"
                    onClick={() => handleBlock(user.id, user.isBlocked)}
                    className={user.isBlocked ? "text-green-400 hover:text-green-300" : "text-red-400 hover:text-red-300"}
                    disabled={blockUser.isPending}
                  >
                    {user.isBlocked ? (
                      <><ShieldCheck className="w-4 h-4 ml-1" /> فك الحظر</>
                    ) : (
                      <><ShieldX className="w-4 h-4 ml-1" /> حظر</>
                    )}
                  </Button>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
