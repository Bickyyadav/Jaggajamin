"use client";

import { useEffect, useState } from "react";
import { fetchAdminSettings, updateAdminSettings } from "@/lib/api/admin";
import { ImageUploadField } from "@/components/admin/ImageUploadField";

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [websiteName, setWebsiteName] = useState("");
  const [tagline, setTagline] = useState("");
  const [logo, setLogo] = useState("");
  const [favicon, setFavicon] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [address, setAddress] = useState("");

  const [facebook, setFacebook] = useState("");
  const [instagram, setInstagram] = useState("");
  const [youtube, setYoutube] = useState("");
  const [linkedin, setLinkedin] = useState("");

  const [aboutText, setAboutText] = useState("");
  const [copyright, setCopyright] = useState("");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");

  useEffect(() => {
    fetchAdminSettings()
      .then((s) => {
        setWebsiteName(s.website_name || "");
        setTagline(s.tagline || "");
        setLogo(s.logo || "");
        setFavicon(s.favicon || "");
        setContactEmail(s.contact_email || "");
        setPhone(s.phone || "");
        setWhatsapp(s.whatsapp || "");
        setAddress(s.address || "");
        setFacebook(s.social_links?.facebook || "");
        setInstagram(s.social_links?.instagram || "");
        setYoutube(s.social_links?.youtube || "");
        setLinkedin(s.social_links?.linkedin || "");
        setAboutText(String(s.footer_content?.about_text || ""));
        setCopyright(String(s.footer_content?.copyright || ""));
        setMetaTitle(String(s.seo_defaults?.meta_title || ""));
        setMetaDescription(String(s.seo_defaults?.meta_description || ""));
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Failed to load settings.")
      )
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      await updateAdminSettings({
        website_name: websiteName.trim(),
        tagline: tagline.trim() || null,
        logo: logo.trim() || null,
        favicon: favicon.trim() || null,
        contact_email: contactEmail.trim() || null,
        phone: phone.trim() || null,
        whatsapp: whatsapp.trim() || null,
        address: address.trim() || null,
        social_links: {
          facebook: facebook.trim(),
          instagram: instagram.trim(),
          youtube: youtube.trim(),
          linkedin: linkedin.trim(),
        },
        footer_content: {
          about_text: aboutText.trim(),
          copyright: copyright.trim(),
        },
        seo_defaults: {
          meta_title: metaTitle.trim(),
          meta_description: metaDescription.trim(),
        },
      });
      setMessage("Site settings saved successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="h-96 animate-pulse rounded-2xl bg-white" />;
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Website Settings</h1>
        <p className="mt-1 text-sm text-slate-600">
          Update branding, logo, contact information, social links, footer text, and SEO defaults.
        </p>
      </div>

      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          {error}
        </div>
      ) : null}
      {message ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          {message}
        </div>
      ) : null}

      <form
        onSubmit={handleSave}
        className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Website Name *
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={websiteName}
              onChange={(e) => setWebsiteName(e.target.value)}
              className="h-10.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Tagline
            </label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="h-10.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm"
            />
          </div>
          <ImageUploadField
            label="Website Logo"
            value={logo}
            onChange={setLogo}
            folder="branding"
            altText={websiteName ? `${websiteName} logo` : "Website logo"}
            previewAspectClass="aspect-[16/6]"
          />
          <ImageUploadField
            label="Favicon"
            value={favicon}
            onChange={setFavicon}
            folder="branding"
            altText={websiteName ? `${websiteName} favicon` : "Favicon"}
            accept="image/*,.ico"
            previewAspectClass="aspect-[16/6]"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Contact Email
            </label>
            <input
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              className="h-10.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Phone</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="h-10.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">WhatsApp</label>
            <input
              type="text"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              className="h-10.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Address</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="h-10.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
          <input
            type="text"
            value={facebook}
            onChange={(e) => setFacebook(e.target.value)}
            placeholder="Facebook URL"
            className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm"
          />
          <input
            type="text"
            value={instagram}
            onChange={(e) => setInstagram(e.target.value)}
            placeholder="Instagram URL"
            className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm"
          />
          <input
            type="text"
            value={youtube}
            onChange={(e) => setYoutube(e.target.value)}
            placeholder="YouTube URL"
            className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm"
          />
          <input
            type="text"
            value={linkedin}
            onChange={(e) => setLinkedin(e.target.value)}
            placeholder="LinkedIn URL"
            className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm"
          />
        </div>

        <div className="space-y-3 border-t border-slate-100 pt-5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Footer About Text
            </label>
            <textarea
              rows={3}
              value={aboutText}
              onChange={(e) => setAboutText(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Footer Copyright
            </label>
            <input
              type="text"
              value={copyright}
              onChange={(e) => setCopyright(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Default SEO Title
            </label>
            <input
              type="text"
              value={metaTitle}
              onChange={(e) => setMetaTitle(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Default SEO Description
            </label>
            <textarea
              rows={2}
              value={metaDescription}
              onChange={(e) => setMetaDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-emerald-700 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save Website Settings"}
        </button>
      </form>
    </div>
  );
}
