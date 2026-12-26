"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { submitPublicInquiry } from "@/lib/api/inquiries";
import type { InquiryCreatePublic } from "@/types/api";
import { CheckCircleIcon } from "@/components/icons/Icons";

interface InquiryFormProps {
  propertyId?: string;
  assignedAgentId?: string;
  defaultInquiryType?: InquiryCreatePublic["inquiry_type"];
  heading?: string;
  subheading?: string;
  defaultMessage?: string;
}

interface InquiryDraft {
  customerName: string;
  email: string;
  phone: string;
  inquiryType: InquiryCreatePublic["inquiry_type"];
  message: string;
}

export function InquiryForm({
  propertyId,
  assignedAgentId,
  defaultInquiryType = "Property Inquiry",
  heading = "Send an Inquiry",
  subheading = "Fill out your details and our advisor will reach out promptly.",
  defaultMessage = "",
}: InquiryFormProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoading } = useAuth();
  const [customerNameDraft, setCustomerNameDraft] = useState<string | null>(null);
  const [emailDraft, setEmailDraft] = useState<string | null>(null);
  const [phoneDraft, setPhoneDraft] = useState<string | null>(null);
  const [inquiryType, setInquiryType] =
    useState<InquiryCreatePublic["inquiry_type"]>(defaultInquiryType);
  const [message, setMessage] = useState(defaultMessage);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const draftStorageKey = useMemo(
    () =>
      `jjn_inquiry_draft:${pathname || "/"}:${propertyId || ""}:${assignedAgentId || ""}`,
    [assignedAgentId, pathname, propertyId]
  );

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      try {
        const raw = window.sessionStorage.getItem(draftStorageKey);
        if (!raw) return;
        const parsed = JSON.parse(raw) as Partial<InquiryDraft>;
        if (typeof parsed.customerName === "string" && parsed.customerName) {
          setCustomerNameDraft(parsed.customerName);
        }
        if (typeof parsed.email === "string" && parsed.email) {
          setEmailDraft(parsed.email);
        }
        if (typeof parsed.phone === "string" && parsed.phone) {
          setPhoneDraft(parsed.phone);
        }
        if (typeof parsed.inquiryType === "string" && parsed.inquiryType) {
          setInquiryType(parsed.inquiryType);
        }
        if (typeof parsed.message === "string" && parsed.message) {
          setMessage(parsed.message);
        }
      } catch {
        // Ignore malformed sessionStorage draft
      }
    });
    return () => {
      cancelled = true;
    };
  }, [draftStorageKey]);

  const customerName = customerNameDraft ?? user?.full_name ?? "";
  const email = emailDraft ?? user?.email ?? "";
  const phone = phoneDraft ?? user?.phone ?? "";
  const loginHref = `/login?next=${encodeURIComponent(pathname || "/contact")}`;

  const saveDraft = () => {
    try {
      const draft: InquiryDraft = {
        customerName,
        email,
        phone,
        inquiryType,
        message,
      };
      window.sessionStorage.setItem(draftStorageKey, JSON.stringify(draft));
    } catch {
      // Ignore storage quota errors
    }
  };

  const clearDraft = () => {
    try {
      window.sessionStorage.removeItem(draftStorageKey);
    } catch {
      // Ignore storage errors
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    if (!user) {
      saveDraft();
      router.push(loginHref);
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await submitPublicInquiry({
        property_id: propertyId || null,
        assigned_agent_id: assignedAgentId || null,
        customer_name: customerName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        message: message.trim(),
        inquiry_type: inquiryType,
      });
      clearDraft();
      setSubmitted(true);
      setCustomerNameDraft(null);
      setEmailDraft(null);
      setPhoneDraft(null);
      setMessage("");
    } catch (err) {
      if (err instanceof Error && /not authenticated|unauthorized/i.test(err.message)) {
        saveDraft();
        router.push(loginHref);
        return;
      }
      setError(
        err instanceof Error
          ? err.message
          : "Could not submit your inquiry. Please verify your details."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-6 text-center">
        <CheckCircleIcon className="mx-auto h-10 w-10 text-emerald-700" />
        <h3 className="mt-3 text-lg font-bold text-slate-900">Inquiry Received</h3>
        <p className="mt-1 text-sm text-slate-600">
          Thank you for reaching out. Our team will contact you shortly.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="mt-4 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_8px_30px_-12px_rgba(15,23,42,0.08)]"
    >
      <h3 className="text-lg font-bold text-slate-900">{heading}</h3>
      <p className="mt-1 text-xs leading-relaxed text-slate-500">{subheading}</p>

      {error ? (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
          {error}
        </div>
      ) : null}

      <div className="mt-4 space-y-3.5">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Full Name
          </label>
          <input
            type="text"
            required
            minLength={2}
            value={customerName}
            onChange={(e) => setCustomerNameDraft(e.target.value)}
            placeholder="Your full name"
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmailDraft(e.target.value)}
              placeholder="you@example.com"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Phone Number
            </label>
            <input
              type="tel"
              required
              minLength={7}
              value={phone}
              onChange={(e) => setPhoneDraft(e.target.value)}
              placeholder="+977-98XXXXXXXX"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Inquiry Type
          </label>
          <select
            value={inquiryType}
            onChange={(e) =>
              setInquiryType(e.target.value as InquiryCreatePublic["inquiry_type"])
            }
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-emerald-600 focus:bg-white focus:outline-none"
          >
            <option value="Property Inquiry">Property Inquiry</option>
            <option value="Schedule Visit">Schedule Visit</option>
            <option value="Callback">Request Callback</option>
            <option value="Agent Contact">Agent Contact</option>
            <option value="General">General Inquiry</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Message
          </label>
          <textarea
            required
            minLength={5}
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Share your preferred visit time or questions..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting || isLoading}
          className="flex h-11 w-full items-center justify-center rounded-xl bg-emerald-700 px-5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Sending Inquiry..." : "Submit Inquiry"}
        </button>
      </div>
    </form>
  );
}
