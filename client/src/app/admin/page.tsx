"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { fetchAdminDashboard } from "@/lib/api/admin";
import { formatNprPrice } from "@/lib/format";
import type { DashboardStatsOut } from "@/types/admin";
import { ShieldCheckIcon } from "@/components/icons/Icons";

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStatsOut | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchAdminDashboard()
      .then((res) => {
        if (!cancelled) setStats(res);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load dashboard.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-white" />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-2xl bg-white" />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        {error || "Unable to load dashboard stats."}
      </div>
    );
  }

  const statCards = [
    {
      label: "Total Properties & Hotels",
      value: stats.total_properties,
      sub: `${stats.published_properties} Published • ${stats.draft_properties} Draft`,
      href: "/admin/properties",
    },
    {
      label: "New Inquiries",
      value: stats.new_inquiries,
      sub: `${stats.total_inquiries} Total Inquiries`,
      href: "/admin/inquiries",
    },
    {
      label: "Active Agents",
      value: stats.total_agents,
      sub: "Manage advisors & profiles",
      href: "/admin/agents",
    },
    {
      label: "Registered Users",
      value: stats.total_users,
      sub: `${stats.pending_properties} Pending listings`,
      href: "/admin/users",
    },
  ];

  const quickActions = [
    { label: "Manage Properties & Hotels", href: "/admin/properties" },
    { label: "Edit Homepage Sections", href: "/admin/homepage" },
    { label: "Manage Hero Banners", href: "/admin/banners" },
    { label: "Edit Header & Footer Menus", href: "/admin/menus" },
    { label: "Locations & Categories", href: "/admin/locations" },
    { label: "Site Settings & Branding", href: "/admin/settings" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Signed in as <span className="font-semibold">{user?.full_name}</span> ({user?.roles.join(", ")}) with full edit access.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800">
          <ShieldCheckIcon className="h-4 w-4" />
          <span>{user?.permissions.length || 0} Permissions Enabled</span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
          >
            <p className="text-xs font-semibold text-slate-500 uppercase">
              {card.label}
            </p>
            <p className="mt-2 text-3xl font-extrabold text-slate-900 tabular-nums">
              {card.value}
            </p>
            <p className="mt-1 text-xs font-medium text-emerald-700">{card.sub}</p>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <h2 className="text-base font-bold text-slate-900">Quick Edit Shortcuts</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {quickActions.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm font-semibold text-slate-800 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
            >
              <span>{action.label}</span>
              <span>→</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Breakdown + Recent Lists */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Properties */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Recent Properties</h2>
            <Link
              href="/admin/properties"
              className="text-xs font-bold text-emerald-700 hover:underline"
            >
              Manage All →
            </Link>
          </div>
          <div className="mt-4 divide-y divide-slate-100">
            {stats.recent_properties.map((prop) => (
              <div
                key={prop.id}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">
                    {prop.title}
                  </p>
                  <p className="text-xs text-slate-500">
                    {prop.property_type} • {prop.listing_type} • {prop.district}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-xs font-bold text-emerald-800 tabular-nums">
                    {formatNprPrice(prop.price, prop.currency, prop.listing_type)}
                  </p>
                  <span className="inline-block rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                    {prop.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Breakdown & Recent Inquiries */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
            <h2 className="text-base font-bold text-slate-900">By Property Type</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {stats.property_stats_by_type.map((item) => (
                <span
                  key={item.label}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700"
                >
                  {item.label}: <strong className="text-slate-900">{item.count}</strong>
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Recent Inquiries</h2>
              <Link
                href="/admin/inquiries"
                className="text-xs font-bold text-emerald-700 hover:underline"
              >
                View All →
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {stats.recent_inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="rounded-xl border border-slate-100 bg-slate-50 p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">
                      {inq.customer_name}
                    </span>
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                      {inq.status}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs text-slate-600">{inq.message}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* All Permissions Overview */}
      {user?.permissions && user.permissions.length > 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
          <h2 className="text-base font-bold text-slate-900">
            Granted Admin Permissions ({user.permissions.length})
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {user.permissions.map((perm) => (
              <span
                key={perm}
                className="rounded-lg bg-emerald-50 px-2.5 py-1 font-mono text-xs font-semibold text-emerald-800"
              >
                {perm}
              </span>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
