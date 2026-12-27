"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import { AdminDialogProvider } from "@/components/admin/AdminDialogContext";
import { cn } from "@/lib/format";
import {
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
  { label: "Properties", href: "/admin/properties", permission: "properties:read", icon: "properties" },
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
      router.replace("/");
    }
  }, [isAdminUser, isLoading, isLoginRoute, router]);

  if (isLoginRoute) {
    return <>{children}</>;
  }

  const handleLogout = async () => {
    await logout();
    router.replace("/");
  };

  if (isLoading || !isAdminUser) {
    return (
      <AdminDialogProvider>
        <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="JaggaJamin Nepal"
              className="mx-auto h-12 w-auto object-contain"
            />
            <p className="mt-4 text-sm font-semibold text-slate-700">
              Verifying administrator session...
            </p>
            <Link
              href="/"
              className="mt-4 inline-block text-xs font-bold text-emerald-700 hover:underline"
            >
              Return to Home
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
        <div className="flex items-center gap-3 border-b border-slate-800/80 px-5 py-4.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white p-1 shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="JaggaJamin Nepal"
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <p className="text-sm font-extrabold tracking-tight text-white">
              JaggaJamin Admin
            </p>
            <p className="text-[10px] font-bold tracking-[0.14em] text-emerald-400 uppercase">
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
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all",
                  active
                    ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-950/30"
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
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 shadow-[0_4px_20px_-12px_rgba(15,23,42,0.1)] backdrop-blur-xl sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open admin menu"
                className="inline-flex h-9.5 w-9.5 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 lg:hidden"
              >
                <MenuIcon className="h-5 w-5" />
              </button>
              <div className="flex items-center gap-2.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
                <span className="text-sm font-extrabold tracking-tight text-slate-900">
                  Admin Control Panel
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Link
                href="/admin/properties?new=1"
                className="rounded-full bg-gradient-to-r from-emerald-700 to-teal-700 px-4 py-2 text-xs font-bold text-white shadow-sm transition-all hover:from-emerald-800 hover:to-teal-800"
              >
                + Add Property
              </Link>
              <Link
                href="/"
                target="_blank"
                className="hidden rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition-colors hover:border-emerald-300 hover:bg-emerald-50/60 hover:text-emerald-800 sm:inline-block"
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
