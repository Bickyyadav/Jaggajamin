"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import { AdminDialogProvider } from "@/components/admin/AdminDialogContext";
import { cn } from "@/lib/format";
import {
  BrandMarkIcon,
  BuildingIcon,
  CloseIcon,
  GridIcon,
  HomeIcon,
  ListIcon,
  MailIcon,
  MapPinIcon,
  MenuIcon,
  ShieldCheckIcon,
  SlidersIcon,
  UserIcon,
} from "@/components/icons/Icons";

interface NavItem {
  label: string;
  href: string;
  permission?: string;
  icon: "dashboard" | "properties" | "categories" | "locations" | "agents" | "inquiries" | "banners" | "homepage" | "menus" | "pages" | "media" | "settings" | "users";
}

const ADMIN_NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/admin", permission: "dashboard:view", icon: "dashboard" },
  { label: "Properties & Hotels", href: "/admin/properties", permission: "properties:read", icon: "properties" },
  { label: "Categories", href: "/admin/categories", permission: "categories:manage", icon: "categories" },
  { label: "Locations", href: "/admin/locations", permission: "locations:manage", icon: "locations" },
  { label: "Agents", href: "/admin/agents", permission: "agents:manage", icon: "agents" },
  { label: "Inquiries", href: "/admin/inquiries", permission: "inquiries:read", icon: "inquiries" },
  { label: "Hero Banners", href: "/admin/banners", permission: "banners:manage", icon: "banners" },
  { label: "Homepage CMS", href: "/admin/homepage", permission: "homepage:manage", icon: "homepage" },
  { label: "Menus & Sidebar", href: "/admin/menus", permission: "menus:manage", icon: "menus" },
  { label: "CMS Pages", href: "/admin/pages", permission: "pages:manage", icon: "pages" },
  { label: "Media Library", href: "/admin/media", permission: "media:manage", icon: "media" },
  { label: "Site Settings", href: "/admin/settings", permission: "settings:manage", icon: "settings" },
  { label: "Users & Permissions", href: "/admin/users", permission: "users:read", icon: "users" },
];

function NavIcon({ icon, className }: { icon: NavItem["icon"]; className?: string }) {
  switch (icon) {
    case "dashboard":
      return <GridIcon className={className} />;
    case "properties":
      return <BuildingIcon className={className} />;
    case "locations":
      return <MapPinIcon className={className} />;
    case "agents":
    case "users":
      return <UserIcon className={className} />;
    case "inquiries":
      return <MailIcon className={className} />;
    case "homepage":
    case "banners":
      return <HomeIcon className={className} />;
    case "settings":
      return <SlidersIcon className={className} />;
    default:
      return <ListIcon className={className} />;
  }
}

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isLoginRoute = pathname === "/admin/login";
  const isAdminUser = Boolean(user?.roles?.includes("admin"));

  useEffect(() => {
    if (!isLoginRoute && !isLoading && !isAdminUser) {
      router.replace(`/admin/login?next=${encodeURIComponent(pathname || "/admin")}`);
    }
  }, [isAdminUser, isLoading, isLoginRoute, pathname, router]);

  if (isLoginRoute) {
    return <>{children}</>;
  }

  const handleLogout = async () => {
    await logout();
    router.replace("/admin/login");
  };

  if (isLoading || !isAdminUser) {
    return (
      <AdminDialogProvider>
        <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <BrandMarkIcon className="mx-auto h-10 w-10 text-emerald-700" />
            <p className="mt-4 text-sm font-semibold text-slate-700">
              Verifying administrator session...
            </p>
            <Link
              href="/admin/login"
              className="mt-4 inline-block text-xs font-bold text-emerald-700 hover:underline"
            >
              Go to Admin Login
            </Link>
          </div>
          <div className="hidden" aria-hidden="true">
            {children}
          </div>
        </div>
      </AdminDialogProvider>
    );
  }

  const navContent = (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex items-center gap-2.5 border-b border-slate-800 px-5 py-4">
          <BrandMarkIcon className="h-8 w-8 text-emerald-500" />
          <div>
            <p className="text-sm font-extrabold tracking-tight text-white">
              JaggaJamin Admin
            </p>
            <p className="text-[11px] font-medium text-emerald-400">
              Full CMS Control
            </p>
          </div>
        </div>

        <nav className="space-y-1 p-3" aria-label="Admin Navigation">
          {ADMIN_NAV_ITEMS.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            const allowed =
              !item.permission ||
              user?.roles.includes("admin") ||
              user?.permissions.includes(item.permission);

            if (!allowed) return null;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors",
                  active
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                )}
              >
                <NavIcon icon={item.icon} className="h-4.5 w-4.5 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-slate-800 p-4">
        <div className="rounded-xl bg-slate-900 p-3">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
            <ShieldCheckIcon className="h-4 w-4" />
            <span>All Permissions Active ({user?.permissions.length || 20})</span>
          </div>
          <p className="mt-1 truncate text-xs text-slate-400">{user?.email}</p>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Link
            href="/"
            className="rounded-xl border border-slate-700 px-3 py-2 text-center text-xs font-semibold text-slate-200 transition-colors hover:bg-slate-800"
          >
            Live Site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-xl bg-rose-600/20 px-3 py-2 text-xs font-semibold text-rose-300 transition-colors hover:bg-rose-600 hover:text-white"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <AdminDialogProvider>
      <div className="flex min-h-screen bg-slate-100/80 text-slate-900">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 bg-slate-950 lg:block">
          <div className="sticky top-0 h-screen overflow-y-auto">{navContent}</div>
        </aside>

        {/* Mobile Sidebar Drawer */}
        {sidebarOpen ? (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-slate-950/60"
              onClick={() => setSidebarOpen(false)}
            />
            <aside className="relative z-10 w-68 max-w-full overflow-y-auto bg-slate-950 shadow-2xl">
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close admin menu"
                className="absolute top-3.5 right-3 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
              {navContent}
            </aside>
          </div>
        ) : null}

        {/* Main Content */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open admin menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-700 lg:hidden"
              >
                <MenuIcon className="h-5 w-5" />
              </button>
              <span className="text-sm font-bold text-slate-800">
                Admin Control Panel
              </span>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/admin/properties?new=1"
                className="rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-emerald-800"
              >
                + Add Property / Hotel
              </Link>
              <Link
                href="/"
                target="_blank"
                className="hidden rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 sm:inline-block"
              >
                View Website
              </Link>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </AdminDialogProvider>
  );
}
