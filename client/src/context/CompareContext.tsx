"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { PropertyOut } from "@/types/api";
import {
  formatNprPrice,
  formatPropertyLocation,
  getPrimaryPropertyImage,
} from "@/lib/format";

export interface CompareItem {
  id: string;
  slug: string;
  title: string;
  priceLabel: string;
  locationLabel: string;
  image: string | null;
}

interface CompareContextValue {
  items: CompareItem[];
  isCompared: (id: string) => boolean;
  toggleCompare: (property: PropertyOut) => void;
  removeCompare: (id: string) => void;
  clearCompare: () => void;
}

const STORAGE_KEY = "jjn_compare_items";
const MAX_COMPARE = 2;

const CompareContext = createContext<CompareContextValue | undefined>(undefined);

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CompareItem[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setItems(parsed.slice(0, MAX_COMPARE));
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const persist = useCallback((next: CompareItem[]) => {
    setItems(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const isCompared = useCallback(
    (id: string) => items.some((item) => item.id === id),
    [items]
  );

  const toggleCompare = useCallback(
    (property: PropertyOut) => {
      const exists = items.some((item) => item.id === property.id);
      if (exists) {
        persist(items.filter((item) => item.id !== property.id));
        return;
      }

      const nextItem: CompareItem = {
        id: property.id,
        slug: property.slug,
        title: property.title,
        priceLabel: formatNprPrice(
          property.price,
          property.currency,
          property.listing_type
        ),
        locationLabel: formatPropertyLocation(property),
        image: getPrimaryPropertyImage(property),
      };

      const next =
        items.length >= MAX_COMPARE
          ? [...items.slice(1), nextItem]
          : [...items, nextItem];
      persist(next);
    },
    [items, persist]
  );

  const removeCompare = useCallback(
    (id: string) => {
      persist(items.filter((item) => item.id !== id));
    },
    [items, persist]
  );

  const clearCompare = useCallback(() => {
    persist([]);
  }, [persist]);

  return (
    <CompareContext.Provider
      value={{ items, isCompared, toggleCompare, removeCompare, clearCompare }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare(): CompareContextValue {
  const ctx = useContext(CompareContext);
  if (!ctx) {
    throw new Error("useCompare must be used inside CompareProvider");
  }
  return ctx;
}
