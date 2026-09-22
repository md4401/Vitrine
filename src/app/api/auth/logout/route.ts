import { NextResponse } from "next/server";
import { getSupabaseSessionServer } from "@/persistence/supabase/session-server";
import { isSupabaseAuthConfigured } from "@/persistence/supabase/auth-config";

export async function POST(request: Request) {
  if (!isSupabaseAuthConfigured()) return NextResponse.json({ ok: false, error: "Supabase Auth não configurado." }, { status: 503 });
  const supabase = await getSupabaseSessionServer();
  await supabase.auth.signOut();
  return NextResponse.redirect(new URL("/login", request.url), { status: 303 });
}

