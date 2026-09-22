export function isSupabaseAuthConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
}

export function isAuthenticationRequired() {
  return process.env.NODE_ENV === "production" || process.env.VITRINE_REQUIRE_AUTH === "true";
}

export function getAdminEmails() {
  return new Set((process.env.VITRINE_ADMIN_EMAILS ?? "").split(",").map((email) => email.trim().toLowerCase()).filter(Boolean));
}

