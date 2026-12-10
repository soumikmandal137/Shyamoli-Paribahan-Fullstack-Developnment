import { NextRequest, NextResponse } from "next/server";

export async function proxy(request: NextRequest) {
  const configuredAdminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL?.trim().toLowerCase();
  let token = request.cookies.get("token")?.value;
  let refreshedAccessToken: string | undefined;
  let refreshedRefreshToken: string | undefined;
  let isAdmin = false;
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

  const readAdminProfile = async (accessToken: string) => {
    const response = await fetch(`${apiBaseUrl}/auth/me`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });
    if (!response.ok) return false;
    const profile = await response.json();
    const user = profile?.data;
    return Boolean(
      configuredAdminEmail &&
        String(user?.role || "").toLowerCase() === "admin" &&
        String(user?.email || "").trim().toLowerCase() === configuredAdminEmail,
    );
  };

  try {
    if (token) isAdmin = await readAdminProfile(token);

    if (!isAdmin) {
      const refreshToken =
        request.cookies.get("refresh-token")?.value ||
        request.cookies.get("refreshToken")?.value;
      if (refreshToken) {
        const refreshResponse = await fetch(`${apiBaseUrl}/api/v1/auth/refresh-token`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken }),
          cache: "no-store",
        });
        if (refreshResponse.ok) {
          const refreshed = await refreshResponse.json();
          token = refreshed?.accessToken || refreshed?.data?.accessToken;
          refreshedAccessToken = token;
          refreshedRefreshToken = refreshed?.refreshToken || refreshed?.data?.refreshToken;
          if (token) isAdmin = await readAdminProfile(token);
        }
      }
    }
  } catch {
    isAdmin = false;
  }

  if (!isAdmin) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  const response = NextResponse.next();
  if (refreshedAccessToken) {
    response.cookies.set("token", refreshedAccessToken, {
      maxAge: 15 * 60,
      path: "/",
      sameSite: "lax",
    });
  }
  if (refreshedRefreshToken) {
    response.cookies.set("refresh-token", refreshedRefreshToken, {
      maxAge: 7 * 24 * 60 * 60,
      path: "/",
      sameSite: "lax",
    });
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/addbus"],
};
