"use client";

import { useCallback, useEffect, useState } from "react";
import {
  createAdminMenu,
  createAdminSidebarItem,
  deleteAdminMenu,
  deleteAdminSidebarItem,
  fetchAdminMenus,
  fetchAdminSidebarItems,
  updateAdminMenu,
  updateAdminSidebarItem,
} from "@/lib/api/admin";
import type { MenuItemInput } from "@/types/admin";
import type { MenuOut, SidebarItemOut } from "@/types/api";
import { useAdminDialog } from "@/components/admin/AdminDialogContext";
import { ImageUploadField } from "@/components/admin/ImageUploadField";

const WIDGET_TYPES = [
  "featured_listings",
  "categories",
  "locations",
  "promo_banner",
  "quick_inquiry",
  "custom_html",
  "agent_spotlight",
];

export default function AdminMenusPage() {
  const { confirm, notify } = useAdminDialog();
  const [tab, setTab] = useState<"menus" | "sidebar">("menus");
  const [menus, setMenus] = useState<MenuOut[]>([]);
  const [sidebarItems, setSidebarItems] = useState<SidebarItemOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Menu form state
  const [editingMenu, setEditingMenu] = useState<MenuOut | null>(null);
  const [menuName, setMenuName] = useState("");
  const [menuSlug, setMenuSlug] = useState("");
  const [menuLocation, setMenuLocation] = useState<"header" | "footer" | "mobile">("header");
  const [menuActive, setMenuActive] = useState(true);
  const [menuItems, setMenuItems] = useState<MenuItemInput[]>([
    { label: "Home", url: "/", sort_order: 0, is_visible: true, open_in_new_tab: false },
  ]);

  // Sidebar form state
  const [editingSidebar, setEditingSidebar] = useState<SidebarItemOut | null>(null);
  const [sbTitle, setSbTitle] = useState("");
  const [sbDescription, setSbDescription] = useState("");
  const [sbImage, setSbImage] = useState("");
  const [sbLink, setSbLink] = useState("");
  const [sbWidgetType, setSbWidgetType] = useState("promo_banner");
  const [sbPosition, setSbPosition] = useState<"left" | "right">("right");
  const [sbOrder, setSbOrder] = useState("0");
  const [sbVisible, setSbVisible] = useState(true);
  const [saving, setSaving] = useState(false);

  const [reloadTick, setReloadTick] = useState(0);

  const load = useCallback(() => {
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([fetchAdminMenus(), fetchAdminSidebarItems()])
      .then(([mRes, sRes]) => {
        if (!cancelled) {
          setMenus(mRes);
          setSidebarItems(sRes);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load menus.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadTick]);

  const startEditMenu = (menu: MenuOut) => {
    setEditingMenu(menu);
    setMenuName(menu.name);
    setMenuSlug(menu.slug);
    setMenuLocation(menu.location as "header" | "footer" | "mobile");
    setMenuActive(menu.is_active);
    setMenuItems(
      [...menu.items]
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((item) => ({
          id: item.id,
          parent_id: item.parent_id,
          label: item.label,
          url: item.url,
          sort_order: item.sort_order,
          is_visible: item.is_visible,
          open_in_new_tab: item.open_in_new_tab,
        }))
    );
  };

  const resetMenuForm = () => {
    setEditingMenu(null);
    setMenuName("");
    setMenuSlug("");
    setMenuLocation("header");
    setMenuActive(true);
    setMenuItems([
      { label: "Home", url: "/", sort_order: 0, is_visible: true, open_in_new_tab: false },
    ]);
  };

  const handleSaveMenu = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        name: menuName.trim(),
        slug: menuSlug.trim() || null,
        location: menuLocation,
        is_active: menuActive,
        items: menuItems.map((item, idx) => ({
          ...item,
          label: item.label.trim(),
          url: item.url.trim(),
          sort_order: idx,
        })),
      };
      if (editingMenu) {
        await updateAdminMenu(editingMenu.id, payload);
      } else {
        await createAdminMenu(payload);
      }
      resetMenuForm();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save menu.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMenu = async (menu: MenuOut) => {
    const ok = await confirm({
      title: "Delete Menu",
      message: `Delete menu "${menu.name}"?`,
      confirmLabel: "Delete",
    });
    if (!ok) return;
    try {
      await deleteAdminMenu(menu.id);
      notify(`Deleted menu "${menu.name}".`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete menu.");
    }
  };

  const resetSidebarForm = () => {
    setEditingSidebar(null);
    setSbTitle("");
    setSbDescription("");
    setSbImage("");
    setSbLink("");
    setSbWidgetType("promo_banner");
    setSbPosition("right");
    setSbOrder("0");
    setSbVisible(true);
  };

  const handleSaveSidebar = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        title: sbTitle.trim(),
        description: sbDescription.trim() || null,
        image: sbImage.trim() || null,
        link: sbLink.trim() || null,
        widget_type: sbWidgetType,
        position: sbPosition,
        sort_order: Number(sbOrder) || 0,
        is_visible: sbVisible,
      };
      if (editingSidebar) {
        await updateAdminSidebarItem(editingSidebar.id, payload);
      } else {
        await createAdminSidebarItem(payload);
      }
      resetSidebarForm();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save sidebar widget.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Navigation Menus & Sidebar Widgets
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Edit Header, Mobile, and Footer navigation links dynamically.
          </p>
        </div>
        <div className="flex rounded-xl border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setTab("menus")}
            className={`rounded-lg px-4 py-1.5 text-xs font-bold ${
              tab === "menus" ? "bg-slate-900 text-white" : "text-slate-600"
            }`}
          >
            Navigation Menus ({menus.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("sidebar")}
            className={`rounded-lg px-4 py-1.5 text-xs font-bold ${
              tab === "sidebar" ? "bg-slate-900 text-white" : "text-slate-600"
            }`}
          >
            Sidebar Widgets ({sidebarItems.length})
          </button>
        </div>
      </div>

      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          {error}
        </div>
      ) : null}

      {tab === "menus" ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSaveMenu}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs lg:col-span-6"
          >
            <h2 className="text-base font-bold text-slate-900">
              {editingMenu ? `Edit Menu: ${editingMenu.name}` : "Create Navigation Menu"}
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Menu Name *
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={menuName}
                  onChange={(e) => setMenuName(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Location
                </label>
                <select
                  value={menuLocation}
                  onChange={(e) =>
                    setMenuLocation(e.target.value as "header" | "footer" | "mobile")
                  }
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
                >
                  <option value="header">header</option>
                  <option value="footer">footer</option>
                  <option value="mobile">mobile</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Slug</label>
                <input
                  type="text"
                  value={menuSlug}
                  onChange={(e) => setMenuSlug(e.target.value)}
                  placeholder="auto-generated if blank"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
                />
              </div>
              <label className="flex cursor-pointer items-center gap-2 self-end rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-bold">
                <input
                  type="checkbox"
                  checked={menuActive}
                  onChange={(e) => setMenuActive(e.target.checked)}
                />
                <span>Active Menu</span>
              </label>
            </div>

            {/* Menu Items Builder */}
            <div className="space-y-2.5 border-t border-slate-100 pt-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 uppercase">Menu Links</span>
                <button
                  type="button"
                  onClick={() =>
                    setMenuItems((prev) => [
                      ...prev,
                      {
                        label: "",
                        url: "/properties",
                        sort_order: prev.length,
                        is_visible: true,
                        open_in_new_tab: false,
                      },
                    ])
                  }
                  className="text-xs font-bold text-emerald-700 hover:underline"
                >
                  + Add Link
                </button>
              </div>

              {menuItems.map((item, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-12 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5"
                >
                  <input
                    type="text"
                    required
                    value={item.label}
                    onChange={(e) => {
                      const next = [...menuItems];
                      next[idx] = { ...item, label: e.target.value };
                      setMenuItems(next);
                    }}
                    placeholder="Label (e.g. Hotels)"
                    className="col-span-4 h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs"
                  />
                  <input
                    type="text"
                    required
                    value={item.url}
                    onChange={(e) => {
                      const next = [...menuItems];
                      next[idx] = { ...item, url: e.target.value };
                      setMenuItems(next);
                    }}
                    placeholder="/properties?property_type=Hotel"
                    className="col-span-5 h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs"
                  />
                  <label className="col-span-2 flex items-center gap-1 text-[11px] font-semibold">
                    <input
                      type="checkbox"
                      checked={item.is_visible}
                      onChange={(e) => {
                        const next = [...menuItems];
                        next[idx] = { ...item, is_visible: e.target.checked };
                        setMenuItems(next);
                      }}
                    />
                    <span>Show</span>
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setMenuItems((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="col-span-1 text-center text-xs font-bold text-rose-600"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 rounded-xl bg-emerald-700 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
              >
                {saving ? "Saving..." : editingMenu ? "Update Menu" : "Create Menu"}
              </button>
              {editingMenu ? (
                <button
                  type="button"
                  onClick={resetMenuForm}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold"
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </form>

          <div className="space-y-4 lg:col-span-6">
            {loading ? (
              <div className="h-48 animate-pulse rounded-2xl bg-white" />
            ) : (
              menus.map((menu) => (
                <div
                  key={menu.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-slate-900">{menu.name}</h3>
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                          {menu.location}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {menu.items.length} links • {menu.is_active ? "Active" : "Inactive"}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => startEditMenu(menu)}
                        className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white"
                      >
                        Edit Links
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMenu(menu)}
                        className="rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {[...menu.items]
                      .sort((a, b) => a.sort_order - b.sort_order)
                      .map((item) => (
                        <span
                          key={item.id}
                          className={`rounded-lg border px-2.5 py-1 text-xs ${
                            item.is_visible
                              ? "border-slate-200 bg-slate-50 text-slate-700"
                              : "border-dashed border-slate-200 text-slate-400 line-through"
                          }`}
                        >
                          {item.label} → {item.url}
                        </span>
                      ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSaveSidebar}
            className="space-y-3.5 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs lg:col-span-5"
          >
            <h2 className="text-base font-bold text-slate-900">
              {editingSidebar ? "Edit Sidebar Widget" : "Add Sidebar Widget"}
            </h2>
            <input
              type="text"
              required
              value={sbTitle}
              onChange={(e) => setSbTitle(e.target.value)}
              placeholder="Widget Title *"
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={sbWidgetType}
                onChange={(e) => setSbWidgetType(e.target.value)}
                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
              >
                {WIDGET_TYPES.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
              <select
                value={sbPosition}
                onChange={(e) => setSbPosition(e.target.value as "left" | "right")}
                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
              >
                <option value="right">right</option>
                <option value="left">left</option>
              </select>
            </div>
            <input
              type="text"
              value={sbLink}
              onChange={(e) => setSbLink(e.target.value)}
              placeholder="Link URL"
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
            />
            <ImageUploadField
              label="Widget Image"
              value={sbImage}
              onChange={setSbImage}
              folder="sidebar"
              altText={sbTitle || "Sidebar widget"}
            />
            <textarea
              rows={2}
              value={sbDescription}
              onChange={(e) => setSbDescription(e.target.value)}
              placeholder="Description"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                value={sbOrder}
                onChange={(e) => setSbOrder(e.target.value)}
                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
              />
              <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold">
                <input
                  type="checkbox"
                  checked={sbVisible}
                  onChange={(e) => setSbVisible(e.target.checked)}
                />
                <span>Visible</span>
              </label>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-xl bg-emerald-700 py-2.5 text-sm font-bold text-white"
            >
              {saving ? "Saving..." : editingSidebar ? "Update Widget" : "Create Widget"}
            </button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            {sidebarItems.map((sb) => (
              <div
                key={sb.id}
                className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4"
              >
                <div>
                  <p className="font-bold text-slate-900">{sb.title}</p>
                  <p className="text-xs text-slate-500">
                    {sb.widget_type} • {sb.position} • {sb.is_visible ? "Visible" : "Hidden"}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSidebar(sb);
                      setSbTitle(sb.title);
                      setSbDescription(sb.description || "");
                      setSbImage(sb.image || "");
                      setSbLink(sb.link || "");
                      setSbWidgetType(sb.widget_type);
                      setSbPosition(sb.position as "left" | "right");
                      setSbOrder(String(sb.sort_order));
                      setSbVisible(sb.is_visible);
                    }}
                    className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const ok = await confirm({
                        title: "Delete Sidebar Widget",
                        message: `Delete sidebar widget "${sb.title}"?`,
                        confirmLabel: "Delete",
                      });
                      if (!ok) return;
                      try {
                        await deleteAdminSidebarItem(sb.id);
                        notify(`Deleted sidebar widget "${sb.title}".`);
                        await load();
                      } catch (err) {
                        setError(
                          err instanceof Error
                            ? err.message
                            : "Could not delete sidebar widget."
                        );
                      }
                    }}
                    className="rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
