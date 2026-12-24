import { apiFetch } from "@/lib/api/client";
import type {
  AuthResponse,
  FavoriteOut,
  InquiryOut,
  MessageResponse,
  PaginatedResponse,
  UserOut,
} from "@/types/api";

export async function loginCustomer(payload: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  return apiFetch<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function registerCustomer(payload: {
  full_name: string;
  email: string;
  phone?: string;
  password: string;
}): Promise<UserOut> {
  return apiFetch<UserOut>("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function logoutCustomer(): Promise<MessageResponse> {
  return apiFetch<MessageResponse>("/auth/logout", {
    method: "POST",
  });
}

export async function fetchCurrentUser(): Promise<UserOut> {
  return apiFetch<UserOut>("/auth/me", {
    retryOnUnauthorized: true,
  });
}

export async function updateCurrentUser(payload: {
  full_name?: string;
  phone?: string;
  profile_image?: string;
}): Promise<UserOut> {
  return apiFetch<UserOut>("/auth/me", {
    method: "PUT",
    body: JSON.stringify(payload),
    retryOnUnauthorized: true,
  });
}

export async function changeCurrentPassword(payload: {
  current_password: string;
  new_password: string;
}): Promise<MessageResponse> {
  return apiFetch<MessageResponse>("/auth/change-password", {
    method: "POST",
    body: JSON.stringify(payload),
    retryOnUnauthorized: true,
  });
}

export async function fetchMyFavorites(): Promise<FavoriteOut[]> {
  return apiFetch<FavoriteOut[]>("/auth/me/favorites", {
    retryOnUnauthorized: true,
  });
}

export async function addMyFavorite(propertyId: string): Promise<FavoriteOut> {
  return apiFetch<FavoriteOut>(`/auth/me/favorites/${encodeURIComponent(propertyId)}`, {
    method: "POST",
    retryOnUnauthorized: true,
  });
}

export async function removeMyFavorite(propertyId: string): Promise<MessageResponse> {
  return apiFetch<MessageResponse>(`/auth/me/favorites/${encodeURIComponent(propertyId)}`, {
    method: "DELETE",
    retryOnUnauthorized: true,
  });
}

export async function fetchMyInquiries(
  page = 1,
  pageSize = 20
): Promise<PaginatedResponse<InquiryOut>> {
  return apiFetch<PaginatedResponse<InquiryOut>>("/auth/me/inquiries", {
    params: { page, page_size: pageSize },
    retryOnUnauthorized: true,
  });
}
