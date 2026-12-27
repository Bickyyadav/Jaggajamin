"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  createAdminUser,
  fetchAdminUsers,
  updateAdminUser,
} from "@/lib/api/admin";
import type { PaginatedResponse, UserOut } from "@/types/api";

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [data, setData] = useState<PaginatedResponse<UserOut> | null>(null);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);

  const [reloadTick, setReloadTick] = useState(0);

  const load = useCallback(() => {
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let cancelled = false;
    fetchAdminUsers({
      search: debouncedSearch || undefined,
      page: 1,
      page_size: 50,
    })
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load users.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, reloadTick]);

  const handleCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await createAdminUser({
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || null,
        password,
        is_active: true,
        is_verified: true,
        roles: ["customer"],
      });
      setFullName("");
      setEmail("");
      setPhone("");
      setPassword("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create user.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (target: UserOut) => {
    try {
      await updateAdminUser(target.id, { is_active: !target.is_active });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update user.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Users & Admin Permissions
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage customer accounts and inspect all permissions granted to your administrator role.
        </p>
      </div>

      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          {error}
        </div>
      ) : null}

      {/* Admin Permissions Card */}
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5">
        <h2 className="text-sm font-bold text-emerald-900">
          Active Admin Role Permissions ({currentUser?.permissions.length || 0})
        </h2>
        <p className="mt-0.5 text-xs text-emerald-800">
          Your administrator account holds full permissions to create, update, publish, and delete all resources.
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {currentUser?.permissions.map((perm) => (
            <span
              key={perm}
              className="rounded-lg border border-emerald-200 bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-800"
            >
              {perm}
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleCreateCustomer}
          className="space-y-3.5 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs lg:col-span-4"
        >
          <h2 className="text-base font-bold text-slate-900">Create Customer Account</h2>
          <input
            type="text"
            required
            minLength={2}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Full Name *"
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
          />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Address *"
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
          />
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone (optional)"
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
          />
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password (min 8 chars) *"
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
          />
          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-xl bg-emerald-700 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            {saving ? "Creating..." : "Create Customer"}
          </button>
        </form>

        <div className="space-y-4 lg:col-span-8">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users by name or email..."
            className="h-10.5 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm shadow-2xs"
          />

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold text-slate-600 uppercase">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                      Loading...
                    </td>
                  </tr>
                ) : (
                  data?.items.map((u) => (
                    <tr key={u.id}>
                      <td className="px-4 py-3">
                        <p className="font-bold text-slate-900">{u.full_name}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                          {u.roles.join(", ")}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            u.is_active
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-rose-50 text-rose-700"
                          }`}
                        >
                          {u.is_active ? "Active" : "Deactivated"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {!u.roles.includes("admin") ? (
                          <button
                            type="button"
                            onClick={() => handleToggleActive(u)}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                          >
                            {u.is_active ? "Deactivate" : "Activate"}
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">Primary Admin</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
