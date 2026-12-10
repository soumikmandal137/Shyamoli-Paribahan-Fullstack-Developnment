import { NextRequest, NextResponse } from "next/server";

type PortalRole = "customer" | "driver" | "staff";
type Profile = { role?: string };

const pathMatches = (pathname: string, base: string) =>
  pathname === base || pathname.startsWith(`${base}/`);

const isPublicPath = (pathname: string) =>
  ["/", "/login", "/register", "/verify-otp", "/findbus", "/offers", "/support"]
    .some((base) => pathMatches(pathname, base));

const requiredRole = (pathname: string): PortalRole | null => {
  if (isPublicPath(pathname)) return null;
  if (pathMatches(pathname, "/staff")) return "staff";
  if (pathMatches(pathname, "/driver")) return "driver";

  const customerPaths = [
    "/user",
    "/myprofile",
    "/viewtickets",
    "/dashboard/bookings",
    "/book-seat",
    "/booking",
    "/busbookingseat",
    "/seatselection",
    "/payment",
  ];
  if (customerPaths.some((base) => pathMatches(pathname, base))) return "customer";

  // Fail closed: newly added frontend pages require a customer session until
  // they are explicitly assigned to another role or marked public.
  return "customer";
};

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  if (
    pathname.startsWith("/_next/") ||
    pathname === "/favicon.ico" ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml"
  ) {
    return NextResponse.next();
  }

  const required = requiredRole(pathname);
  if (!required) return NextResponse.next();

  const apiBaseUrl = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
  let accessToken = request.cookies.get("token")?.value;
  let refreshedAccessToken: string | undefined;
  let refreshedRefreshToken: string | undefined;
  let profile: Profile | null = null;

  const readProfile = async (token: string): Promise<Profile | null> => {
    const response = await fetch(`${apiBaseUrl}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!response.ok) return null;
    const result = await response.json();
    return result?.data || null;
  };

  try {
    if (accessToken) profile = await readProfile(accessToken);

    if (!profile) {
      const refreshToken =
        request.cookies.get("refresh-token")?.value ||
        request.cookies.get("refreshToken")?.value;

      if (refreshToken) {
        const response = await fetch(`${apiBaseUrl}/api/v1/auth/refresh-token`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken }),
          cache: "no-store",
        });

        if (response.ok) {
          const result = await response.json();
          accessToken = result?.accessToken || result?.data?.accessToken || result?.token;
          refreshedAccessToken = accessToken;
          refreshedRefreshToken = result?.refreshToken || result?.data?.refreshToken;
          if (accessToken) profile = await readProfile(accessToken);
        }
      }
    }
  } catch {
    profile = null;
  }

  const attachRefreshedCookies = (response: NextResponse) => {
    const secure = request.nextUrl.protocol === "https:";
    if (refreshedAccessToken) {
      response.cookies.set("token", refreshedAccessToken, {
        maxAge: 15 * 60,
        path: "/",
        sameSite: "lax",
        secure,
      });
    }
    if (refreshedRefreshToken) {
      response.cookies.set("refresh-token", refreshedRefreshToken, {
        maxAge: 7 * 24 * 60 * 60,
        path: "/",
        sameSite: "lax",
        secure,
      });
    }
    return response;
  };

  if (!profile) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${request.nextUrl.pathname}${request.nextUrl.search}`);
    return attachRefreshedCookies(NextResponse.redirect(loginUrl));
  }

  const actualRole = String(profile.role || "").trim().toLowerCase();
  if (actualRole !== required) {
    const redirectUrl = new URL("/login", request.url);
    redirectUrl.searchParams.set("reason", "unauthorized");
    return attachRefreshedCookies(NextResponse.redirect(redirectUrl));
  }

  return attachRefreshedCookies(NextResponse.next());
}

export const config = {
  matcher: ["/:path*"],
};
