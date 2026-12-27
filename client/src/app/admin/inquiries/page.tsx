"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  assignAdminInquiryAgent,
  fetchAdminAgents,
  fetchAdminInquiries,
  updateAdminInquiryStatus,
} from "@/lib/api/admin";
import type { AgentOut, InquiryOut, PaginatedResponse } from "@/types/api";

const INQUIRY_STATUSES = ["New", "Contacted", "In Progress", "Completed", "Closed"];

export default function AdminInquiriesPage() {
  const [data, setData] = useState<PaginatedResponse<InquiryOut> | null>(null);
  const [agents, setAgents] = useState<AgentOut[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});

  useEffect(() => {
    let cancelled = false;
    fetchAdminAgents()
      .then((agentsRes) => {
        if (!cancelled) setAgents(agentsRes);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchAdminInquiries({
      status: statusFilter || undefined,
      page: 1,
      page_size: 50,
    })
      .then((inqRes) => {
        if (!cancelled) {
          setData(inqRes);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load inquiries.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [statusFilter]);

  const handleStatusChange = async (inq: InquiryOut, nextStatus: string) => {
    try {
      const updated = await updateAdminInquiryStatus(inq.id, {
        status: nextStatus,
        admin_notes: notesDraft[inq.id] ?? inq.admin_notes ?? undefined,
      });
      setData((prev) =>
        prev
          ? {
              ...prev,
              items: prev.items.map((item) => (item.id === inq.id ? updated : item)),
            }
          : prev
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update inquiry.");
    }
  };

  const handleSaveNotes = async (inq: InquiryOut) => {
    try {
      const updated = await updateAdminInquiryStatus(inq.id, {
        status: inq.status,
        admin_notes: notesDraft[inq.id] ?? inq.admin_notes ?? "",
      });
      setData((prev) =>
        prev
          ? {
              ...prev,
              items: prev.items.map((item) => (item.id === inq.id ? updated : item)),
            }
          : prev
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save notes.");
    }
  };

  const handleAssignAgent = async (inqId: string, agentId: string) => {
    try {
      const updated = await assignAdminInquiryAgent(inqId, agentId || null);
      setData((prev) =>
        prev
          ? {
              ...prev,
              items: prev.items.map((item) => (item.id === inqId ? updated : item)),
            }
          : prev
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to assign agent.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Customer Inquiries</h1>
          <p className="mt-1 text-sm text-slate-600">
            Review leads, update inquiry status, add internal notes, and assign agents.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-800"
        >
          <option value="">All Statuses</option>
          {INQUIRY_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          {error}
        </div>
      ) : null}

      <div className="space-y-4">
        {loading ? (
          <div className="h-48 animate-pulse rounded-2xl bg-white" />
        ) : !data || data.items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
            No inquiries found.
          </div>
        ) : (
          data.items.map((inq) => (
            <div
              key={inq.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
            >
              <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold text-slate-900">
                      {inq.customer_name}
                    </h2>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                      {inq.inquiry_type}
                    </span>
                    <span className="text-xs text-slate-400">
                      {new Date(inq.created_at).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    {inq.email} • {inq.phone}
                  </p>
                  {inq.property ? (
                    <Link
                      href={`/properties/${inq.property.slug}`}
                      target="_blank"
                      className="mt-1 inline-block text-xs font-bold text-emerald-700 hover:underline"
                    >
                      Property: {inq.property.title}
                    </Link>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={inq.status}
                    onChange={(e) => handleStatusChange(inq, e.target.value)}
                    className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-bold text-slate-800"
                  >
                    {INQUIRY_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>

                  <select
                    value={inq.assigned_agent_id || ""}
                    onChange={(e) => handleAssignAgent(inq.id, e.target.value)}
                    className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-800"
                  >
                    <option value="">Unassigned Agent</option>
                    {agents.map((ag) => (
                      <option key={ag.id} value={ag.id}>
                        {ag.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-700">{inq.message}</p>

              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={notesDraft[inq.id] ?? inq.admin_notes ?? ""}
                  onChange={(e) =>
                    setNotesDraft((prev) => ({ ...prev, [inq.id]: e.target.value }))
                  }
                  placeholder="Add internal admin notes..."
                  className="h-9.5 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs focus:border-emerald-600 focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleSaveNotes(inq)}
                  className="h-9.5 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  Save Notes
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
