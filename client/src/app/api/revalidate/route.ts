import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { API_V1_PREFIX, getServerApiOrigin } from "@/lib/config";

const ALLOWED_STATIC_TAGS = new Set([
  "homepage",
  "cms",
  "site-settings",
  "menus",
  "banners",
  "sidebar",
  "categories",
  "locations",
  "properties",
  "agents",
  "pages",
]);

function isAllowedTag(tag: string): boolean {
  if (ALLOWED_STATIC_TAGS.has(tag)) return true;
  return (
    tag.startsWith("property:") ||
    tag.startsWith("agent:") ||
    tag.startsWith("page:")
  );
}

async function isAdminSession(request: NextRequest): Promise<boolean> {
  const cookieHeader = request.headers.get("cookie") || "";
  if (!cookieHeader) return false;

  const backendBase = `${getServerApiOrigin()}${API_V1_PREFIX}`;
  try {
    const meRes = await fetch(`${backendBase}/auth/me`, {
      method: "GET",
      headers: { cookie: cookieHeader },
      cache: "no-store",
    });
    if (!meRes.ok) return false;
    const data = (await meRes.json()) as { roles?: string[] };
    return Array.isArray(data.roles) && data.roles.includes("admin");
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  if (!(await isAdminSession(request))) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  let body: { tags?: unknown } = {};
  try {
    body = (await request.json()) as { tags?: unknown };
  } catch {
    return NextResponse.json({ message: "Invalid JSON body" }, { status: 400 });
  }

  const rawTags = Array.isArray(body.tags) ? body.tags : [];
  const validTags = rawTags
    .filter((t): t is string => typeof t === "string" && isAllowedTag(t));

  for (const tag of validTags) {
    revalidateTag(tag, { expire: 0 });
  }

  return NextResponse.json({ revalidated: validTags });
}
