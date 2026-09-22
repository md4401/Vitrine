import { NextResponse, type NextRequest } from "next/server";
import { getAdminEmails, isAuthenticationRequired, isSupabaseAuthConfigured } from "@/persistence/supabase/auth-config";
import { refreshAuthSession } from "@/persistence/supabase/session-proxy";

function isPublicPath(pathname: string) {
  return pathname === "/login"
    || pathname === "/api/config"
    || pathname.startsWith("/auth/")
    || pathname.startsWith("/api/auth/")
    || pathname.startsWith("/p/");
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  if (isPublicPath(pathname)) return NextResponse.next();
  if (!isAuthenticationRequired() && !isSupabaseAuthConfigured()) return NextResponse.next();
  if (!isSupabaseAuthConfigured()) {
    if (pathname.startsWith("/api/")) return NextResponse.json({ ok: false, error: "Autenticação administrativa não configurada." }, { status: 503 });
    return NextResponse.redirect(new URL("/login?error=config", request.url));
  }
  const { response, claims } = await refreshAuthSession(request);
  if (!claims) {
    if (pathname.startsWith("/api/")) return NextResponse.json({ ok: false, error: "Autenticação necessária." }, { status: 401 });
    const login = new URL("/login", request.url);
    login.searchParams.set("next", pathname);
    return NextResponse.redirect(login);
  }
  const email = typeof claims.email === "string" ? claims.email.toLowerCase() : "";
  const admins = getAdminEmails();
  if (!admins.size || !email || !admins.has(email)) {
    if (pathname.startsWith("/api/")) return NextResponse.json({ ok: false, error: "Acesso administrativo não autorizado." }, { status: 403 });
    const login = new URL("/login", request.url);
    login.searchParams.set("error", admins.size ? "forbidden" : "config");
    return NextResponse.redirect(login);
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif)$).*)"],
};
