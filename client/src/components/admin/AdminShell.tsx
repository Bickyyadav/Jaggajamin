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

interface NavGroup {
  title: string;
  items: NavItem[];
}

const ADMIN_NAV_GROUPS: NavGroup[] = [
  {
    title: "Overview",
    items: [
      { label: "Dashboard", href: "/admin", permission: "dashboard:view", icon: "dashboard" },
    ],
  },
  {
    title: "Marketplace",
    items: [
      { label: "Properties", href: "/admin/properties", permission: "properties:read", icon: "properties" },
      { label: "Categories", href: "/admin/categories", permission: "categories:manage", icon: "categories" },
      { label: "Locations", href: "/admin/locations", permission: "locations:manage", icon: "locations" },
      { label: "Agents", href: "/admin/agents", permission: "agents:manage", icon: "agents" },
      { label: "Inquiries", href: "/admin/inquiries", permission: "inquiries:read", icon: "inquiries" },
    ],
  },
  {
    title: "Content",
    items: [
      { label: "Hero Banners", href: "/admin/banners", permission: "banners:manage", icon: "banners" },
      { label: "Homepage CMS", href: "/admin/homepage", permission: "homepage:manage", icon: "homepage" },
      { label: "Menus & Sidebar", href: "/admin/menus", permission: "menus:manage", icon: "menus" },
      { label: "CMS Pages", href: "/admin/pages", permission: "pages:manage", icon: "pages" },
      { label: "Media Library", href: "/admin/media", permission: "media:manage", icon: "media" },
    ],
  },
  {
    title: "System",
    items: [
      { label: "Site Settings", href: "/admin/settings", permission: "settings:manage", icon: "settings" },
      { label: "Users & Permissions", href: "/admin/users", permission: "users:read", icon: "users" },
    ],
  },
];

const ICON_COLOR_MAP: Record<NavItem["icon"], string> = {
  dashboard: "bg-blue-500/15 text-blue-400 group-hover:bg-blue-500/25",
  properties: "bg-emerald-500/15 text-emerald-400 group-hover:bg-emerald-500/25",
  categories: "bg-amber-500/15 text-amber-400 group-hover:bg-amber-500/25",
  locations: "bg-rose-500/15 text-rose-400 group-hover:bg-rose-500/25",
  agents: "bg-indigo-500/15 text-indigo-400 group-hover:bg-indigo-500/25",
  inquiries: "bg-sky-500/15 text-sky-400 group-hover:bg-sky-500/25",
  banners: "bg-rose-500/15 text-rose-400 group-hover:bg-rose-500/25",
  homepage: "bg-amber-500/15 text-amber-400 group-hover:bg-amber-500/25",
  menus: "bg-teal-500/15 text-teal-400 group-hover:bg-teal-500/25",
  pages: "bg-blue-500/15 text-blue-400 group-hover:bg-blue-500/25",
  media: "bg-violet-500/15 text-violet-400 group-hover:bg-violet-500/25",
  settings: "bg-white/10 text-slate-300 group-hover:bg-white/15",
  users: "bg-emerald-500/15 text-emerald-400 group-hover:bg-emerald-500/25",
};

const ACTIVE_ICON_COLOR_MAP: Record<NavItem["icon"], string> = {
  dashboard: "bg-blue-700 text-white shadow-xs shadow-blue-900/20",
  properties: "bg-emerald-600 text-white shadow-xs shadow-emerald-900/20",
  categories: "bg-amber-700 text-white shadow-xs shadow-amber-900/20",
  locations: "bg-rose-600 text-white shadow-xs shadow-rose-900/20",
  agents: "bg-indigo-600 text-white shadow-xs shadow-indigo-900/20",
  inquiries: "bg-sky-600 text-white shadow-xs shadow-sky-900/20",
  banners: "bg-rose-600 text-white shadow-xs shadow-rose-900/20",
  homepage: "bg-amber-700 text-white shadow-xs shadow-amber-900/20",
  menus: "bg-teal-600 text-white shadow-xs shadow-teal-900/20",
  pages: "bg-blue-700 text-white shadow-xs shadow-blue-900/20",
  media: "bg-violet-600 text-white shadow-xs shadow-violet-900/20",
  settings: "bg-slate-800 text-white shadow-xs shadow-slate-900/20",
  users: "bg-emerald-600 text-white shadow-xs shadow-emerald-900/20",
};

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
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  const isLoginRoute = pathname === "/admin/login";
  const isAdminUser = Boolean(user?.roles?.includes("admin"));

  useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  useEffect(() => {
    if (!isAdminUser || isLoginRoute) return;
    const timer = setTimeout(() => {
      for (const group of ADMIN_NAV_GROUPS) {
        for (const item of group.items) {
          if (item.href !== pathname) {
            router.prefetch(item.href);
          }
        }
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [isAdminUser, isLoginRoute, pathname, router]);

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

  const userInitial = user?.full_name?.trim()?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || "A";

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-[#141820]">
      <div>
        {/* Minimalist Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <Link href="/admin" className="flex items-center gap-2.5">
            <div className="flex h-8.5 w-8.5 items-center justify-center rounded-lg bg-white p-1 shadow-xs">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo.png"
                alt="JaggaJamin Nepal"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-[13px] font-bold tracking-tight text-white">
                JaggaJamin
              </span>
              <span className="mt-1 text-[9px] font-semibold tracking-[0.18em] text-slate-400 uppercase">
                Studio CMS
              </span>
            </div>
          </Link>
          <span className="rounded-full border border-white/15 bg-white/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-slate-200">
            Admin
          </span>
        </div>

        {/* Grouped Minimalist Navigation */}
        <nav className="space-y-5 px-3 py-4" aria-label="Admin Navigation">
          {ADMIN_NAV_GROUPS.map((group) => {
            const visibleItems = group.items.filter(
              (item) =>
                !item.permission ||
                user?.roles.includes("admin") ||
                user?.permissions.includes(item.permission)
            );

            if (visibleItems.length === 0) return null;

            return (
              <div key={group.title}>
                <p className="mb-1.5 px-3 text-[10px] font-semibold tracking-[0.16em] text-slate-500 uppercase">
                  {group.title}
                </p>
                <div className="space-y-0.5">
                  {visibleItems.map((item) => {
                    const routeActive =
                      item.href === "/admin"
                        ? pathname === "/admin"
                        : pathname === item.href || pathname.startsWith(`${item.href}/`);
                    const active = pendingHref ? pendingHref === item.href : routeActive;
                    const isTransitioning = pendingHref === item.href && !routeActive;

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        prefetch={true}
                        onMouseEnter={() => router.prefetch(item.href)}
                        onClick={() => {
                          if (item.href !== pathname) {
                            setPendingHref(item.href);
                          }
                          setSidebarOpen(false);
                        }}
                        className={cn(
                          "group relative flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-[13px] transition-all duration-150",
                          active
                            ? "bg-white/10 font-semibold text-white ring-1 ring-white/15"
                            : "font-medium text-slate-300 hover:bg-white/6 hover:text-white"
                        )}
                      >
                        <span
                          className={cn(
                            "absolute top-1/2 left-0 h-4 w-[3px] -translate-y-1/2 rounded-r-full transition-all duration-150",
                            active
                              ? "bg-white opacity-100"
                              : "bg-white/40 opacity-0 group-hover:opacity-60"
                          )}
                        />
                        <span
                          className={cn(
                            "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-all duration-150",
                            active ? ACTIVE_ICON_COLOR_MAP[item.icon] : ICON_COLOR_MAP[item.icon]
                          )}
                        >
                          <NavIcon icon={item.icon} className="h-3.5 w-3.5" />
                        </span>
                        <span className="truncate">{item.label}</span>
                        {isTransitioning ? (
                          <span className="ml-auto h-1.5 w-1.5 animate-ping rounded-full bg-emerald-400" />
                        ) : null}
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>
      </div>

      {/* Minimalist Footer */}
      <div className="border-t border-white/10 p-3.5">
        <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 p-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-xs font-bold text-slate-900 shadow-xs">
            {userInitial}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <ShieldCheckIcon className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              <span className="truncate text-[11px] font-semibold text-slate-100">
                {user?.permissions.length || 20} permissions
              </span>
            </div>
            <p className="truncate text-[11px] text-slate-400">{user?.email}</p>
          </div>
        </div>

        <div className="mt-2.5 grid grid-cols-2 gap-1.5">
          <Link
            href="/"
            className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-center text-[11px] font-semibold text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
          >
            Live Site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300 transition-colors hover:border-rose-500/30 hover:bg-rose-500/20 hover:text-rose-300"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <AdminDialogProvider>
      <div className="flex min-h-screen bg-[#f8fafc] text-slate-900">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-slate-200/80 bg-[#141820] lg:block">
          <div className="sticky top-0 h-screen overflow-y-auto [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-white/15 [&::-webkit-scrollbar-track]:bg-transparent">
            {navContent}
          </div>
        </aside>

        {/* Mobile Sidebar Drawer */}
        {sidebarOpen ? (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px]"
              onClick={() => setSidebarOpen(false)}
            />
            <aside className="relative z-10 w-68 max-w-full overflow-y-auto border-r border-white/10 bg-[#141820] shadow-2xl">
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close admin menu"
                className="absolute top-3.5 right-3 rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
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
