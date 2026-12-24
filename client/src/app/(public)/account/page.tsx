"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { fetchMyInquiries, updateCurrentUser } from "@/lib/api/auth";
import type { InquiryOut } from "@/types/api";
import { PropertyCard } from "@/components/ui/PropertyCard";

export default function AccountPage() {
  const { user, favorites, isLoading, refreshAuth } = useAuth();
  const [inquiries, setInquiries] = useState<InquiryOut[]>([]);
  const [draftFullName, setDraftFullName] = useState<string | null>(null);
  const [draftPhone, setDraftPhone] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState<string | null>(null);

  const fullName = draftFullName ?? user?.full_name ?? "";
  const phone = draftPhone ?? user?.phone ?? "";

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    fetchMyInquiries(1, 20)
      .then((res) => {
        if (!cancelled) setInquiries(res.items);
      })
      .catch(() => {
        if (!cancelled) setInquiries([]);
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-48 animate-pulse rounded-2xl bg-slate-100" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold text-slate-900">Sign in to view your account</h1>
        <p className="mt-2 text-sm text-slate-600">
          Access your saved favorite properties, submitted inquiries, and profile details.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/login?next=/account"
            className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
          >
            Login
          </Link>
          <Link
            href="/register"
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
          >
            Register
          </Link>
        </div>
      </div>
    );
  }

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMessage(null);
    try {
      await updateCurrentUser({
        full_name: fullName.trim(),
        phone: phone.trim() || undefined,
      });
      await refreshAuth();
      setDraftFullName(null);
      setDraftPhone(null);
      setProfileMessage("Profile updated successfully.");
    } catch (err) {
      setProfileMessage(
        err instanceof Error ? err.message : "Could not update profile."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="bg-slate-50/70 py-12">
      <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
        {/* Profile Header */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <h1 className="text-2xl font-extrabold text-slate-900">
            Hello, {user.full_name}
          </h1>
          <p className="mt-1 text-sm text-slate-500">{user.email}</p>

          <form
            onSubmit={handleProfileSave}
            className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-6 sm:grid-cols-3"
          >
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setDraftFullName(e.target.value)}
                className="h-10.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Phone
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setDraftPhone(e.target.value)}
                className="h-10.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={savingProfile}
                className="h-10.5 rounded-xl bg-slate-900 px-5 text-sm font-bold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
              >
                {savingProfile ? "Saving..." : "Update Profile"}
              </button>
            </div>
          </form>
          {profileMessage ? (
            <p className="mt-3 text-xs font-semibold text-emerald-700">{profileMessage}</p>
          ) : null}
        </div>

        {/* Saved Favorites */}
        <section>
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">
              Saved Properties ({favorites.length})
            </h2>
            <Link
              href="/properties"
              className="text-sm font-semibold text-emerald-700 hover:underline"
            >
              Explore More
            </Link>
          </div>
          {favorites.length > 0 ? (
            <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {favorites.map((fav) => (
                <PropertyCard key={fav.id} property={fav.property} />
              ))}
            </div>
          ) : (
            <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              You have not saved any favorite properties yet. Click the heart icon on any listing to save it here.
            </div>
          )}
        </section>

        {/* My Inquiries */}
        <section>
          <h2 className="text-xl font-bold text-slate-900">
            My Inquiries ({inquiries.length})
          </h2>
          {inquiries.length > 0 ? (
            <div className="mt-5 space-y-3">
              {inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800">
                        {inq.inquiry_type}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                        {inq.status}
                      </span>
                    </div>
                    <span className="text-xs text-slate-400">
                      {new Date(inq.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  {inq.property ? (
                    <Link
                      href={`/properties/${inq.property.slug}`}
                      className="mt-2 block text-sm font-bold text-slate-900 hover:text-emerald-700"
                    >
                      {inq.property.title}
                    </Link>
                  ) : null}
                  <p className="mt-1.5 text-sm text-slate-600">{inq.message}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              No inquiries submitted yet.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
