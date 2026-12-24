"use client";

import { useCallback, useEffect, useState } from "react";
import {
  createAdminAgent,
  deleteAdminAgent,
  fetchAdminAgents,
  updateAdminAgent,
} from "@/lib/api/admin";
import type { AgentOut } from "@/types/api";
import { useAdminDialog } from "@/components/admin/AdminDialogContext";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { SafeImage } from "@/components/ui/SafeImage";

export default function AdminAgentsPage() {
  const { confirm, notify } = useAdminDialog();
  const [items, setItems] = useState<AgentOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editing, setEditing] = useState<AgentOut | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [designation, setDesignation] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [bio, setBio] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [isFeatured, setIsFeatured] = useState(true);
  const [saving, setSaving] = useState(false);

  const [reloadTick, setReloadTick] = useState(0);

  const load = useCallback(() => {
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchAdminAgents()
      .then((res) => {
        if (!cancelled) setItems(res);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load agents.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadTick]);

  const resetForm = () => {
    setEditing(null);
    setName("");
    setSlug("");
    setDesignation("");
    setPhone("");
    setEmail("");
    setProfileImage("");
    setBio("");
    setIsActive(true);
    setIsFeatured(true);
  };

  const startEdit = (agent: AgentOut) => {
    setEditing(agent);
    setName(agent.name);
    setSlug(agent.slug);
    setDesignation(agent.designation || "");
    setPhone(agent.phone);
    setEmail(agent.email);
    setProfileImage(agent.profile_image || "");
    setBio(agent.bio || "");
    setIsActive(agent.is_active);
    setIsFeatured(agent.is_featured);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        name: name.trim(),
        slug: slug.trim() || null,
        designation: designation.trim() || null,
        phone: phone.trim(),
        email: email.trim(),
        profile_image: profileImage.trim() || null,
        bio: bio.trim() || null,
        is_active: isActive,
        is_featured: isFeatured,
      };
      if (editing) {
        await updateAdminAgent(editing.id, payload);
      } else {
        await createAdminAgent(payload);
      }
      resetForm();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save agent.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (agent: AgentOut) => {
    const ok = await confirm({
      title: "Delete Agent",
      message: `Are you sure you want to delete agent "${agent.name}"?`,
      confirmLabel: "Delete",
    });
    if (!ok) return;
    try {
      await deleteAdminAgent(agent.id);
      notify(`Deleted agent "${agent.name}".`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete agent.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Agents & Advisors</h1>
        <p className="mt-1 text-sm text-slate-600">
          Add, edit, or feature real estate agents displayed on the homepage and property pages.
        </p>
      </div>

      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-3.5 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs lg:col-span-4"
        >
          <h2 className="text-base font-bold text-slate-900">
            {editing ? `Edit Agent: ${editing.name}` : "Add New Agent"}
          </h2>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Full Name *</label>
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Designation</label>
            <input
              type="text"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              placeholder="Senior Hospitality Advisor"
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Phone *</label>
              <input
                type="tel"
                required
                minLength={7}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Email *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
              />
            </div>
          </div>
          <ImageUploadField
            label="Profile Image"
            value={profileImage}
            onChange={setProfileImage}
            folder="agents"
            altText={name || "Agent profile"}
            previewAspectClass="aspect-[4/3]"
          />
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Slug</label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="auto-generated if empty"
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Bio</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-bold">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
              />
              <span>Featured</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-bold">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              <span>Active</span>
            </label>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 rounded-xl bg-emerald-700 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              {saving ? "Saving..." : editing ? "Update Agent" : "Create Agent"}
            </button>
            {editing ? (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold"
              >
                Cancel
              </button>
            ) : null}
          </div>
        </form>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs lg:col-span-8">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-bold text-slate-600 uppercase">
              <tr>
                <th className="px-4 py-3">Agent</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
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
                items.map((agent) => (
                  <tr key={agent.id}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                          <SafeImage
                            src={agent.profile_image}
                            alt={agent.name}
                            className="h-full w-full"
                          />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{agent.name}</p>
                          <p className="text-xs text-slate-500">{agent.designation || "Advisor"}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <p>{agent.phone}</p>
                      <p className="text-slate-400">{agent.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        <span
                          className={`inline-block w-fit rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            agent.is_active
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {agent.is_active ? "Active" : "Inactive"}
                        </span>
                        {agent.is_featured ? (
                          <span className="inline-block w-fit rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                            Featured
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(agent)}
                          className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(agent)}
                          className="rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
