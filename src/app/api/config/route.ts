import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/persistence/supabase/server";
import { isGooglePlacesConfigured } from "@/integrations/google-places";
import { isAuthenticationRequired, isSupabaseAuthConfigured } from "@/persistence/supabase/auth-config";

export function GET() {
  return NextResponse.json({
    ok: true,
    supabaseConfigured: isSupabaseConfigured(),
    googlePlacesConfigured: isGooglePlacesConfigured(),
    authConfigured: isSupabaseAuthConfigured(),
    authRequired: isAuthenticationRequired(),
  });
}
