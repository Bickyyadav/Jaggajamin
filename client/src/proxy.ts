import { NextResponse, type NextRequest } from "next/server";
import { API_V1_PREFIX, getServerApiOrigin } from "@/lib/config";

const ACCESS_COOKIE_NAME = "access_token";
const REFRESH_COOKIE_NAME = "refresh_token";

interface AuthMePayload {
  roles?: string[];
}

interface RefreshPayload {
  user?: {
    roles?: string[];
  };
}

function redirectHome(request: NextRequest): NextResponse {
  return NextResponse.redirect(new URL("/", request.url));
}

function redirectAdmin(request: NextRequest): NextResponse {
  return NextResponse.redirect(new URL("/admin", request.url));
}

async function resolveSessionRoles(
  request: NextRequest
): Promise<{ isAdmin: boolean; setCookies: string[] }> {
  const cookieHeader = request.headers.get("cookie") || "";
  const hasAccess = Boolean(request.cookies.get(ACCESS_COOKIE_NAME)?.value);
  const hasRefresh = Boolean(request.cookies.get(REFRESH_COOKIE_NAME)?.value);

  if (!hasAccess && !hasRefresh) {
    return { isAdmin: false, setCookies: [] };
  }

  const backendBase = `${getServerApiOrigin()}${API_V1_PREFIX}`;

  try {
    if (hasAccess) {
      const meRes = await fetch(`${backendBase}/auth/me`, {
        method: "GET",
        headers: { cookie: cookieHeader },
        cache: "no-store",
      });
      if (meRes.ok) {
        const data = (await meRes.json()) as AuthMePayload;
        const roles = Array.isArray(data.roles) ? data.roles : [];
        return { isAdmin: roles.includes("admin"), setCookies: [] };
      }
    }

    if (hasRefresh) {
      const refreshRes = await fetch(`${backendBase}/auth/refresh`, {
        method: "POST",
        headers: { cookie: cookieHeader },
        cache: "no-store",
      });
      if (refreshRes.ok) {
        const data = (await refreshRes.json()) as RefreshPayload;
        const roles = Array.isArray(data.user?.roles) ? data.user.roles : [];
        const getSetCookie = (
          refreshRes.headers as Headers & { getSetCookie?: () => string[] }
        ).getSetCookie;
        const setCookies = typeof getSetCookie === "function"
          ? getSetCookie.call(refreshRes.headers)
          : [];
        return { isAdmin: roles.includes("admin"), setCookies };
      }
    }
  } catch {
    return { isAdmin: false, setCookies: [] };
  }

  return { isAdmin: false, setCookies: [] };
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAdminLogin = pathname === "/admin/login";

  const { isAdmin, setCookies } = await resolveSessionRoles(request);

  if (isAdminLogin) {
    if (isAdmin) {
      return redirectAdmin(request);
    }
    const hasSessionCookie =
      Boolean(request.cookies.get(ACCESS_COOKIE_NAME)?.value) ||
      Boolean(request.cookies.get(REFRESH_COOKIE_NAME)?.value);
    if (hasSessionCookie) {
      return redirectHome(request);
    }
    return NextResponse.next();
  }

  if (!isAdmin) {
    return redirectHome(request);
  }

  const response = NextResponse.next();
  for (const cookie of setCookies) {
    response.headers.append("set-cookie", cookie);
  }
  return response;
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
