"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import {
  addMyFavorite,
  fetchCurrentUser,
  fetchMyFavorites,
  loginCustomer,
  logoutCustomer,
  registerCustomer,
  removeMyFavorite,
} from "@/lib/api/auth";
import type { FavoriteOut, UserOut } from "@/types/api";

interface AuthContextValue {
  user: UserOut | null;
  favorites: FavoriteOut[];
  favoriteIds: Set<string>;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<UserOut>;
  register: (payload: {
    full_name: string;
    email: string;
    phone?: string;
    password: string;
  }) => Promise<UserOut>;
  logout: () => Promise<void>;
  refreshAuth: () => Promise<void>;
  toggleFavorite: (propertyId: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const EMPTY_FAVORITES: FavoriteOut[] = [];
const EMPTY_FAVORITE_IDS = new Set<string>();
const emptySubscribe = () => () => {};

function useIsHydrated(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserOut | null>(null);
  const [favorites, setFavorites] = useState<FavoriteOut[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const refreshAuth = useCallback(async () => {
    try {
      const me = await fetchCurrentUser();
      setUser(me);
      try {
        const favs = await fetchMyFavorites();
        setFavorites(favs);
      } catch {
        setFavorites([]);
      }
    } catch {
      setUser(null);
      setFavorites([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadSession() {
      try {
        const me = await fetchCurrentUser();
        if (cancelled) return;
        setUser(me);
        setIsLoading(false);

        const isAdminRoute =
          typeof window !== "undefined" &&
          window.location.pathname.startsWith("/admin");
        if (!isAdminRoute) {
          fetchMyFavorites()
            .then((favs) => {
              if (!cancelled) setFavorites(favs);
            })
            .catch(() => {
              if (!cancelled) setFavorites([]);
            });
        }
      } catch {
        if (!cancelled) {
          setUser(null);
          setFavorites([]);
          setIsLoading(false);
        }
      }
    }
    void loadSession();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await loginCustomer({ email, password });
      setUser(res.user);
      try {
        const favs = await fetchMyFavorites();
        setFavorites(favs);
      } catch {
        setFavorites([]);
      }
      return res.user;
    },
    []
  );

  const register = useCallback(
    async (payload: {
      full_name: string;
      email: string;
      phone?: string;
      password: string;
    }) => {
      const created = await registerCustomer(payload);
      await loginCustomer({ email: payload.email, password: payload.password });
      setUser(created);
      setFavorites([]);
      return created;
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await logoutCustomer();
    } finally {
      setUser(null);
      setFavorites([]);
    }
  }, []);

  const favoriteIds = useMemo(
    () => new Set(favorites.map((fav) => fav.property_id)),
    [favorites]
  );

  const toggleFavorite = useCallback(
    async (propertyId: string): Promise<boolean> => {
      if (!user) {
        const currentPath =
          typeof window !== "undefined"
            ? `${window.location.pathname}${window.location.search}`
            : "/properties";
        const nextUrl = encodeURIComponent(currentPath || "/properties");
        router.push(`/login?next=${nextUrl}`);
        return false;
      }

      const currentlySaved = favoriteIds.has(propertyId);
      if (currentlySaved) {
        setFavorites((prev) => prev.filter((item) => item.property_id !== propertyId));
        try {
          await removeMyFavorite(propertyId);
          return false;
        } catch {
          const restored = await fetchMyFavorites().catch(() => favorites);
          setFavorites(restored);
          return true;
        }
      } else {
        try {
          const added = await addMyFavorite(propertyId);
          setFavorites((prev) => [added, ...prev.filter((item) => item.property_id !== propertyId)]);
          return true;
        } catch {
          return false;
        }
      }
    },
    [favoriteIds, favorites, router, user]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      favorites,
      favoriteIds,
      isLoading,
      login,
      register,
      logout,
      refreshAuth,
      toggleFavorite,
    }),
    [favoriteIds, favorites, isLoading, login, logout, refreshAuth, register, toggleFavorite, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  const isHydrated = useIsHydrated();
  return useMemo(() => {
    if (isHydrated) return ctx;
    return {
      ...ctx,
      user: null,
      favorites: EMPTY_FAVORITES,
      favoriteIds: EMPTY_FAVORITE_IDS,
      isLoading: true,
    };
  }, [ctx, isHydrated]);
}
