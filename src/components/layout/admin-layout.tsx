import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/components/auth-provider";
import { 
  LayoutDashboard, 
  Users, 
  Package, 
  Layers, 
  Image as ImageIcon, 
  Server, 
  Wallet, 
  Settings, 
  History,
  LogOut
} from "lucide-react";

const ADMIN_LINKS = [
  { href: "/admin", label: "لوحة القيادة", icon: LayoutDashboard },
  { href: "/admin/orders", label: "الطلبات", icon: Package },
  { href: "/admin/recharges", label: "طلبات الشحن", icon: Wallet },
  { href: "/admin/services", label: "الخدمات", icon: Layers },
  { href: "/admin/categories", label: "الأقسام", icon: Layers },
  { href: "/admin/banners", label: "البنرات", icon: ImageIcon },
  { href: "/admin/users", label: "المستخدمين", icon: Users },
  { href: "/admin/providers", label: "المزودين", icon: Server },
  { href: "/admin/audit-logs", label: "سجل العمليات", icon: History },
  { href: "/admin/settings", label: "الإعدادات", icon: Settings },
];

export function AdminLayout({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [location] = useLocation();

  if (!user || (user.role !== "admin" && user.role !== "super_admin")) {
    return (
      <div className="min-h-screen flex items-center justify-center flex-col gap-4 text-center">
        <ShieldAlert className="w-16 h-16 text-destructive" />
        <h1 className="text-2xl font-bold">غير مصرح لك بالدخول</h1>
        <Link href="/" className="text-primary hover:underline">العودة للرئيسية</Link>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] flex bg-background text-foreground" dir="rtl">
      {/* Sidebar */}
      <aside className="w-64 border-l border-white/5 bg-card/50 flex flex-col fixed inset-y-0 right-0">
        <div className="h-16 flex items-center px-6 border-b border-white/5">
          <Link href="/" className="flex items-center gap-3">
            <div className="h-8 w-8 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center">
              <span className="text-sm font-bold text-white leading-none">ح</span>
            </div>
            <span className="font-bold text-white">لوحة الإدارة</span>
          </Link>
        </div>
        
        <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
          {ADMIN_LINKS.map((link) => {
            const isActive = location === link.href;
            return (
              <Link 
                key={link.href} 
                href={link.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive 
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" 
                    : "text-muted-foreground hover:bg-white/5 hover:text-white"
                }`}
              >
                <link.icon className="w-4 h-4" />
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/5">
          <Link 
            href="/"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-white/5 hover:text-white transition-all"
          >
            <LogOut className="w-4 h-4 rotate-180" />
            العودة للمنصة
          </Link>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 pr-64">
        <div className="h-16 flex items-center justify-between px-8 border-b border-white/5 bg-background/60 backdrop-blur-sm sticky top-0 z-10">
          <h2 className="font-semibold">
            {ADMIN_LINKS.find(l => l.href === location)?.label || "لوحة القيادة"}
          </h2>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-muted-foreground">{user.name}</span>
            <div className="px-2 py-1 rounded bg-primary/20 text-primary text-xs font-medium">
              {user.role === 'super_admin' ? 'مدير عام' : 'مشرف'}
            </div>
          </div>
        </div>
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  );
}

import { ShieldAlert } from "lucide-react";