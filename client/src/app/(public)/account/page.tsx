"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { fetchMyInquiries, updateCurrentUser } from "@/lib/api/auth";
import type { InquiryOut } from "@/types/api";
import { PropertyCard } from "@/components/ui/PropertyCard";
import { ArrowRightIcon, HeartIcon, MailIcon } from "@/components/icons/Icons";

export default function AccountPage() {
  const router = useRouter();
  const { user, favorites, isLoading, refreshAuth, logout } = useAuth();
  const [inquiries, setInquiries] = useState<InquiryOut[]>([]);
  const [draftFullName, setDraftFullName] = useState<string | null>(null);
  const [draftPhone, setDraftPhone] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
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
      <div className="bg-[#F7F6F2] py-12">
        <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
          <div className="h-48 animate-pulse rounded-[12px] bg-[#E7E5DF]" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-[#F7F6F2] py-16 sm:py-24">
        <div className="mx-auto max-w-lg px-4">
          <div className="relative overflow-hidden rounded-[12px] border border-[#E7E6E2] bg-white p-8 text-center shadow-[0_14px_36px_-16px_rgba(24,24,27,0.1)]">
            <div className="absolute inset-x-0 top-0 h-1 bg-[#1D352B]" aria-hidden="true" />
            <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#71717A] uppercase">
              Account Access
            </p>
            <h1 className="font-display mt-2.5 text-2xl font-semibold tracking-[-0.02em] text-[#18181B]">
              Sign in to view your account
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
              Access your saved favorite properties, submitted inquiries, and profile details.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/login?next=/account"
                className="rounded-full bg-[#1D352B] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#152820]"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-full border border-[#E4E4E7] bg-white px-6 py-2.5 text-xs font-semibold text-[#18181B] transition-colors hover:border-[#1D352B] hover:text-[#1D352B]"
              >
                Register
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const initials = (user.full_name || user.email || "U")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      router.push("/");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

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
    <div className="bg-[#F7F6F2] py-10 sm:py-14">
      <div className="mx-auto max-w-screen-2xl space-y-10 px-4 sm:px-6 lg:px-8">
        {/* Profile Header */}
        <div className="relative overflow-hidden rounded-[12px] border border-[#E7E6E2] bg-white p-6 shadow-[0_14px_38px_-18px_rgba(24,24,27,0.08)] sm:p-8">
          <div className="absolute inset-x-0 top-0 h-1 bg-[#1D352B]" aria-hidden="true" />

          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="font-display flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#1D352B] text-lg font-semibold text-white">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="font-mono text-[10.5px] font-medium tracking-[0.14em] text-[#71717A] uppercase">
                  Account Dashboard
                </p>
                <h1 className="font-display mt-0.5 truncate text-2xl font-semibold tracking-[-0.02em] text-[#18181B] sm:text-[28px]">
                  Hello, {user.full_name}
                </h1>
                <p className="truncate text-sm text-[#71717A]">{user.email}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 rounded-[8px] border border-[#E7E6E2] bg-[#F7F6F2] px-3.5 py-2">
                <HeartIcon className="h-4 w-4 text-[#1D352B]" />
                <span className="font-mono text-xs font-semibold text-[#18181B] tabular-nums">
                  {favorites.length}
                </span>
                <span className="text-xs text-[#71717A]">Saved</span>
              </div>
              <div className="flex items-center gap-2 rounded-[8px] border border-[#E7E6E2] bg-[#F7F6F2] px-3.5 py-2">
                <MailIcon className="h-4 w-4 text-[#1D352B]" />
                <span className="font-mono text-xs font-semibold text-[#18181B] tabular-nums">
                  {inquiries.length}
                </span>
                <span className="text-xs text-[#71717A]">Inquiries</span>
              </div>
              <button
                type="button"
                onClick={() => void handleLogout()}
                disabled={loggingOut}
                className="rounded-[8px] border border-[#E4E4E7] bg-white px-4 py-2 text-xs font-semibold text-[#18181B] transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-60"
              >
                {loggingOut ? "Logging out..." : "Logout"}
              </button>
            </div>
          </div>

          <form
            onSubmit={handleProfileSave}
            className="mt-6 grid grid-cols-1 gap-4 border-t border-[#E7E6E2] pt-6 sm:grid-cols-3"
          >
            <div>
              <label className="mb-1.5 block font-mono text-[11px] font-medium tracking-[0.06em] text-[#71717A] uppercase">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setDraftFullName(e.target.value)}
                className="h-11 w-full rounded-[6px] border border-[#E7E6E2] bg-[#F7F6F2] px-3.5 text-sm text-[#18181B] focus:border-[#1D352B] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block font-mono text-[11px] font-medium tracking-[0.06em] text-[#71717A] uppercase">
                Phone
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setDraftPhone(e.target.value)}
                placeholder="+977-98XXXXXXXX"
                className="h-11 w-full rounded-[6px] border border-[#E7E6E2] bg-[#F7F6F2] px-3.5 text-sm text-[#18181B] placeholder:text-[#A1A1AA] focus:border-[#1D352B] focus:bg-white focus:outline-none"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={savingProfile}
                className="h-11 w-full rounded-[6px] bg-[#1D352B] px-6 text-xs font-semibold text-white transition-colors hover:bg-[#152820] disabled:opacity-60 sm:w-auto"
              >
                {savingProfile ? "Saving..." : "Update Profile"}
              </button>
            </div>
          </form>
          {profileMessage ? (
            <p className="mt-3 text-xs font-semibold text-[#1D352B]">{profileMessage}</p>
          ) : null}
        </div>

        {/* Saved Favorites */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#E7E6E2] pb-4">
            <div>
              <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#71717A] uppercase">
                Shortlist
              </p>
              <h2 className="font-display mt-1 text-2xl font-semibold tracking-[-0.02em] text-[#18181B]">
                Saved Properties ({favorites.length})
              </h2>
            </div>
            <Link
              href="/properties"
              className="group inline-flex items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white px-4 py-1.5 text-xs font-medium text-[#18181B] transition-colors hover:border-[#1D352B] hover:bg-[#1D352B] hover:text-white"
            >
              <span>Explore More</span>
              <ArrowRightIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
          {favorites.length > 0 ? (
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {favorites.map((fav) => (
                <PropertyCard key={fav.id} property={fav.property} />
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-[10px] border border-dashed border-[#D4D4D8] bg-white/70 p-10 text-center">
              <p className="text-sm text-[#52525B]">
                You have not saved any favorite properties yet. Click the heart icon on any listing to save it here.
              </p>
              <Link
                href="/properties"
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#1D352B] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#152820]"
              >
                <span>Browse Properties</span>
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </section>

        {/* My Inquiries */}
        <section>
          <div className="border-b border-[#E7E6E2] pb-4">
            <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#71717A] uppercase">
              Activity
            </p>
            <h2 className="font-display mt-1 text-2xl font-semibold tracking-[-0.02em] text-[#18181B]">
              My Inquiries ({inquiries.length})
            </h2>
          </div>
          {inquiries.length > 0 ? (
            <div className="mt-6 space-y-3.5">
              {inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="rounded-[10px] border border-[#E7E6E2] bg-white p-5 transition-colors hover:border-[#1D352B]/35"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-[#1D352B] px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-white uppercase">
                        {inq.inquiry_type}
                      </span>
                      <span className="rounded-full border border-[#E7E6E2] bg-[#F7F6F2] px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-[#52525B] uppercase">
                        {inq.status}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-[#71717A]">
                      {new Date(inq.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  {inq.property ? (
                    <Link
                      href={`/properties/${inq.property.slug}`}
                      className="font-display mt-2.5 block text-base font-semibold text-[#18181B] transition-colors hover:text-[#1D352B]"
                    >
                      {inq.property.title}
                    </Link>
                  ) : null}
                  <p className="mt-1.5 text-sm leading-relaxed text-[#52525B]">{inq.message}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-[10px] border border-dashed border-[#D4D4D8] bg-white/70 p-10 text-center text-sm text-[#52525B]">
              No inquiries submitted yet.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
