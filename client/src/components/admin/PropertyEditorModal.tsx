"use client";

import { useState } from "react";
import { LISTING_TYPES, PROPERTY_TYPES } from "@/lib/config";
import {
  createAdminProperty,
  deleteAdminPropertyImage,
  reorderAdminPropertyImages,
  updateAdminProperty,
  updateAdminPropertyImage,
  uploadAdminMedia,
  uploadAdminPropertyImages,
} from "@/lib/api/admin";
import type { PropertyImageInput } from "@/types/admin";
import type {
  AgentOut,
  CategoryOut,
  LocationOut,
  PropertyImageOut,
  PropertyOut,
} from "@/types/api";
import { CloseIcon } from "@/components/icons/Icons";
import { SafeImage } from "@/components/ui/SafeImage";

const AREA_UNITS = [
  "Ropani",
  "Aana",
  "Paisa",
  "Daam",
  "Bigha",
  "Kattha",
  "Dhur",
  "Sq. Ft.",
  "Sq. Meter",
];

const PROPERTY_STATUSES = ["Draft", "Pending", "Published", "Rejected", "Archived"];
const CONDITIONS = [
  "Brand New",
  "Like New",
  "Good",
  "Needs Renovation",
  "Under Construction",
];
const FURNISHING = ["Unfurnished", "Semi-Furnished", "Fully Furnished"];
const FACING = [
  "East",
  "West",
  "North",
  "South",
  "North-East",
  "North-West",
  "South-East",
  "South-West",
];
const OWNERSHIP = ["Freehold", "Leasehold", "Joint", "Company"];

interface PropertyEditorModalProps {
  property: PropertyOut | null;
  categories: CategoryOut[];
  locations: LocationOut[];
  agents: AgentOut[];
  onClose: () => void;
  onSaved: (saved: PropertyOut) => void;
}

export function PropertyEditorModal({
  property,
  categories,
  locations,
  agents,
  onClose,
  onSaved,
}: PropertyEditorModalProps) {
  const isEditing = Boolean(property);

  const [title, setTitle] = useState(property?.title || "");
  const [slug, setSlug] = useState(property?.slug || "");
  const [description, setDescription] = useState(property?.description || "");
  const [propertyType, setPropertyType] = useState(property?.property_type || "Hotel");
  const [listingType, setListingType] = useState(property?.listing_type || "For Sale");
  const [price, setPrice] = useState(property ? String(property.price) : "");
  const [currency, setCurrency] = useState(property?.currency || "NPR");

  const [province, setProvince] = useState(property?.province || "Bagmati Province");
  const [district, setDistrict] = useState(property?.district || "Kathmandu");
  const [municipality, setMunicipality] = useState(
    property?.municipality || "Kathmandu Metropolitan"
  );
  const [areaName, setAreaName] = useState(property?.area_name || "");
  const [address, setAddress] = useState(property?.address || "");

  const [bedrooms, setBedrooms] = useState(
    property?.bedrooms !== null && property?.bedrooms !== undefined
      ? String(property.bedrooms)
      : ""
  );
  const [bathrooms, setBathrooms] = useState(
    property?.bathrooms !== null && property?.bathrooms !== undefined
      ? String(property.bathrooms)
      : ""
  );
  const [kitchens, setKitchens] = useState(
    property?.kitchens !== null && property?.kitchens !== undefined
      ? String(property.kitchens)
      : ""
  );
  const [parkingSpaces, setParkingSpaces] = useState(
    property?.parking_spaces !== null && property?.parking_spaces !== undefined
      ? String(property.parking_spaces)
      : ""
  );

  const [landArea, setLandArea] = useState(
    property?.land_area !== null && property?.land_area !== undefined
      ? String(property.land_area)
      : ""
  );
  const [landAreaUnit, setLandAreaUnit] = useState(property?.land_area_unit || "Aana");
  const [builtArea, setBuiltArea] = useState(
    property?.built_area !== null && property?.built_area !== undefined
      ? String(property.built_area)
      : ""
  );
  const [builtAreaUnit, setBuiltAreaUnit] = useState(
    property?.built_area_unit || "Sq. Ft."
  );

  const [propertyCondition, setPropertyCondition] = useState(
    property?.property_condition || ""
  );
  const [furnishingStatus, setFurnishingStatus] = useState(
    property?.furnishing_status || ""
  );
  const [facingDirection, setFacingDirection] = useState(
    property?.facing_direction || ""
  );
  const [ownershipType, setOwnershipType] = useState(property?.ownership_type || "");

  const [categoryId, setCategoryId] = useState(property?.category_id || "");
  const [locationId, setLocationId] = useState(property?.location_id || "");
  const [agentId, setAgentId] = useState(property?.agent_id || "");

  const [status, setStatus] = useState(property?.status || "Published");
  const [isFeatured, setIsFeatured] = useState(property?.is_featured ?? false);
  const [isVerified, setIsVerified] = useState(property?.is_verified ?? true);

  // Image management
  const [images, setImages] = useState<PropertyImageOut[]>(
    property?.images
      ? [...property.images].sort((a, b) => a.sort_order - b.sort_order)
      : []
  );
  const [draftImages, setDraftImages] = useState<PropertyImageInput[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const intOrNull = (v: string): number | null =>
    v.trim() === "" ? null : Number.parseInt(v, 10);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        slug: slug.trim() || null,
        description: description.trim(),
        property_type: propertyType,
        listing_type: listingType,
        price: price.trim(),
        currency: currency.trim() || "NPR",
        province: province.trim(),
        district: district.trim(),
        municipality: municipality.trim(),
        area_name: areaName.trim() || null,
        address: address.trim(),
        bedrooms: intOrNull(bedrooms),
        bathrooms: intOrNull(bathrooms),
        kitchens: intOrNull(kitchens),
        parking_spaces: intOrNull(parkingSpaces),
        land_area: landArea.trim() || null,
        land_area_unit: landArea.trim() ? landAreaUnit : null,
        built_area: builtArea.trim() || null,
        built_area_unit: builtArea.trim() ? builtAreaUnit : null,
        property_condition: propertyCondition || null,
        furnishing_status: furnishingStatus || null,
        facing_direction: facingDirection || null,
        ownership_type: ownershipType || null,
        category_id: categoryId || null,
        location_id: locationId || null,
        agent_id: agentId || null,
        status,
        is_featured: isFeatured,
        is_verified: isVerified,
      };

      const saved =
        isEditing && property
          ? await updateAdminProperty(property.id, payload)
          : await createAdminProperty({
              ...payload,
              images: draftImages,
            });
      onSaved(saved);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not save property. Check all required fields."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploadingImages(true);
    setError(null);
    try {
      if (property) {
        const created = await uploadAdminPropertyImages(property.id, files, title);
        setImages((prev) => [...prev, ...created]);
      } else {
        const uploadedItems = await Promise.all(
          files.map((file) =>
            uploadAdminMedia(file, "properties", title.trim() || file.name)
          )
        );
        setDraftImages((prev) => {
          const baseOrder = prev.length;
          const hasPrimary = prev.some((img) => img.is_primary);
          return [
            ...prev,
            ...uploadedItems.map((media, idx) => ({
              image_url: media.url,
              public_id: media.public_id,
              alt_text: title.trim() || media.file_name,
              is_primary: !hasPrimary && idx === 0,
              sort_order: baseOrder + idx,
            })),
          ];
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploadingImages(false);
      e.target.value = "";
    }
  };

  const handleSetDraftPrimary = (targetIdx: number) => {
    setDraftImages((prev) =>
      prev.map((img, idx) => ({ ...img, is_primary: idx === targetIdx }))
    );
  };

  const handleMoveDraftImage = (index: number, direction: -1 | 1) => {
    const nextIdx = index + direction;
    setDraftImages((prev) => {
      if (nextIdx < 0 || nextIdx >= prev.length) return prev;
      const reordered = [...prev];
      const [moved] = reordered.splice(index, 1);
      reordered.splice(nextIdx, 0, moved);
      return reordered.map((img, idx) => ({ ...img, sort_order: idx }));
    });
  };

  const handleDeleteDraftImage = (targetIdx: number) => {
    setDraftImages((prev) => {
      const remaining = prev.filter((_, idx) => idx !== targetIdx);
      if (remaining.length > 0 && !remaining.some((img) => img.is_primary)) {
        remaining[0] = { ...remaining[0], is_primary: true };
      }
      return remaining.map((img, idx) => ({ ...img, sort_order: idx }));
    });
  };

  const handleSetPrimary = async (imageId: string) => {
    if (!property) return;
    try {
      await updateAdminPropertyImage(property.id, imageId, { is_primary: true });
      setImages((prev) =>
        prev.map((img) => ({ ...img, is_primary: img.id === imageId }))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update primary image.");
    }
  };

  const handleMoveImage = async (index: number, direction: -1 | 1) => {
    if (!property) return;
    const nextIdx = index + direction;
    if (nextIdx < 0 || nextIdx >= images.length) return;
    const reordered = [...images];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(nextIdx, 0, moved);
    setImages(reordered);
    try {
      const updated = await reorderAdminPropertyImages(
        property.id,
        reordered.map((img) => img.id)
      );
      setImages(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reorder images.");
    }
  };

  const handleDeleteImage = async (imageId: string) => {
    if (!property) return;
    try {
      await deleteAdminPropertyImage(property.id, imageId);
      setImages((prev) => prev.filter((img) => img.id !== imageId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete image.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-xs sm:p-6">
      <div className="my-4 w-full max-w-4xl rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              {isEditing ? `Edit: ${property?.title}` : "Add New Property / Hotel"}
            </h2>
            <p className="text-xs text-slate-500">
              Full CRUD access across all property fields, pricing, status, and gallery images.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-6 p-6">
          {error ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
              {error}
            </div>
          ) : null}

          {/* Core Info */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Title *
              </label>
              <input
                type="text"
                required
                minLength={3}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Himalayan Heritage Boutique Hotel in Thamel"
                className="h-10.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Slug (optional, auto-generated if blank)
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="himalayan-heritage-boutique-hotel"
                className="h-10.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Property Type *
                </label>
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="h-10.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                >
                  {PROPERTY_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Listing Type *
                </label>
                <select
                  value={listingType}
                  onChange={(e) => setListingType(e.target.value)}
                  className="h-10.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                >
                  {LISTING_TYPES.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.value}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Price *
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  step="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="185000000"
                  className="h-10.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Currency
                </label>
                <input
                  type="text"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="h-10.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm uppercase focus:border-emerald-600 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="h-10.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                >
                  {PROPERTY_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <label className="flex cursor-pointer items-center gap-2 self-end rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                />
                <span>Featured</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2 self-end rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={isVerified}
                  onChange={(e) => setIsVerified(e.target.checked)}
                />
                <span>Verified</span>
              </label>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Description *
              </label>
              <textarea
                required
                minLength={10}
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detailed property / hotel description..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Location & Relationships */}
          <div className="border-t border-slate-100 pt-5">
            <h3 className="mb-3 text-sm font-bold text-slate-900">
              Location & Assignment
            </h3>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Province *
                </label>
                <input
                  type="text"
                  required
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  District *
                </label>
                <input
                  type="text"
                  required
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Municipality *
                </label>
                <input
                  type="text"
                  required
                  value={municipality}
                  onChange={(e) => setMunicipality(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Area / Tole
                </label>
                <input
                  type="text"
                  value={areaName}
                  onChange={(e) => setAreaName(e.target.value)}
                  placeholder="Thamel, Lakeside..."
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Street Address *
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="JP Road, Thamel, Kathmandu"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Category
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                >
                  <option value="">None</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  CMS Location
                </label>
                <select
                  value={locationId}
                  onChange={(e) => setLocationId(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                >
                  <option value="">None</option>
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name} ({loc.location_type})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Assigned Agent
                </label>
                <select
                  value={agentId}
                  onChange={(e) => setAgentId(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                >
                  <option value="">Unassigned</option>
                  {agents.map((ag) => (
                    <option key={ag.id} value={ag.id}>
                      {ag.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Specifications */}
          <div className="border-t border-slate-100 pt-5">
            <h3 className="mb-3 text-sm font-bold text-slate-900">
              Rooms, Area & Specifications
            </h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Bedrooms / Rooms
                </label>
                <input
                  type="number"
                  min={0}
                  value={bedrooms}
                  onChange={(e) => setBedrooms(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Bathrooms
                </label>
                <input
                  type="number"
                  min={0}
                  value={bathrooms}
                  onChange={(e) => setBathrooms(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Kitchens
                </label>
                <input
                  type="number"
                  min={0}
                  value={kitchens}
                  onChange={(e) => setKitchens(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Parking
                </label>
                <input
                  type="number"
                  min={0}
                  value={parkingSpaces}
                  onChange={(e) => setParkingSpaces(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Land Area
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={landArea}
                  onChange={(e) => setLandArea(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Land Unit
                </label>
                <select
                  value={landAreaUnit}
                  onChange={(e) => setLandAreaUnit(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                >
                  {AREA_UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Built Area
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={builtArea}
                  onChange={(e) => setBuiltArea(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Built Unit
                </label>
                <select
                  value={builtAreaUnit}
                  onChange={(e) => setBuiltAreaUnit(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                >
                  {AREA_UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Condition
                </label>
                <select
                  value={propertyCondition}
                  onChange={(e) => setPropertyCondition(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs focus:border-emerald-600 focus:bg-white focus:outline-none"
                >
                  <option value="">Select</option>
                  {CONDITIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Furnishing
                </label>
                <select
                  value={furnishingStatus}
                  onChange={(e) => setFurnishingStatus(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs focus:border-emerald-600 focus:bg-white focus:outline-none"
                >
                  <option value="">Select</option>
                  {FURNISHING.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Facing
                </label>
                <select
                  value={facingDirection}
                  onChange={(e) => setFacingDirection(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs focus:border-emerald-600 focus:bg-white focus:outline-none"
                >
                  <option value="">Select</option>
                  {FACING.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Ownership
                </label>
                <select
                  value={ownershipType}
                  onChange={(e) => setOwnershipType(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs focus:border-emerald-600 focus:bg-white focus:outline-none"
                >
                  <option value="">Select</option>
                  {OWNERSHIP.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Images Manager */}
          <div className="border-t border-slate-100 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Property Gallery Images</h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Upload photos from your computer to Cloudinary; public URLs are saved to NeonDB. Primary image appears as the cover photo.
                </p>
              </div>
              <label
                className={`inline-flex h-10 cursor-pointer items-center justify-center rounded-xl px-4 text-xs font-bold text-white transition-colors ${
                  uploadingImages
                    ? "bg-slate-400"
                    : "bg-slate-900 hover:bg-emerald-700"
                }`}
              >
                <span>
                  {uploadingImages ? "Uploading to Cloudinary..." : "+ Upload Images from Computer"}
                </span>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  disabled={uploadingImages}
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            {(() => {
              const galleryItems = isEditing ? images : draftImages;
              if (galleryItems.length === 0) return null;
              return (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {galleryItems.map((img, idx) => {
                    const imageId = "id" in img && typeof img.id === "string" ? img.id : null;
                    const key = imageId ?? `${img.image_url}-${idx}`;
                    return (
                      <div
                        key={key}
                        className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
                      >
                        <div className="aspect-[16/10] w-full bg-slate-200">
                          <SafeImage
                            src={img.image_url}
                            alt={img.alt_text || "Property photo"}
                            className="h-full w-full"
                          />
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-1.5 p-2.5">
                          <button
                            type="button"
                            onClick={() =>
                              imageId
                                ? handleSetPrimary(imageId)
                                : handleSetDraftPrimary(idx)
                            }
                            className={`rounded-lg px-2 py-1 text-[11px] font-bold ${
                              img.is_primary
                                ? "bg-emerald-700 text-white"
                                : "border border-slate-200 bg-white text-slate-700"
                            }`}
                          >
                            {img.is_primary ? "Primary" : "Set Primary"}
                          </button>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() =>
                                isEditing
                                  ? handleMoveImage(idx, -1)
                                  : handleMoveDraftImage(idx, -1)
                              }
                              className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-xs disabled:opacity-40"
                            >
                              ←
                            </button>
                            <button
                              type="button"
                              disabled={idx === galleryItems.length - 1}
                              onClick={() =>
                                isEditing
                                  ? handleMoveImage(idx, 1)
                                  : handleMoveDraftImage(idx, 1)
                              }
                              className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-xs disabled:opacity-40"
                            >
                              →
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                imageId
                                  ? handleDeleteImage(imageId)
                                  : handleDeleteDraftImage(idx)
                              }
                              className="rounded bg-rose-50 px-2 py-0.5 text-[11px] font-bold text-rose-700 hover:bg-rose-100"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-emerald-700 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-800 disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : isEditing
                ? "Save Changes"
                : "Create Property / Hotel"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
