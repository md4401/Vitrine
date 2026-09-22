import "server-only";
import { getAdminEmails, isAuthenticationRequired, isSupabaseAuthConfigured } from "@/persistence/supabase/auth-config";
import { getSupabaseSessionServer } from "@/persistence/supabase/session-server";

export class AuthenticationError extends Error {
  constructor(message: string, public readonly code: "UNAUTHENTICATED" | "FORBIDDEN" | "AUTH_NOT_CONFIGURED") {
    super(message);
    this.name = "AuthenticationError";
  }
}

export async function requireAdminUser() {
  if (!isAuthenticationRequired() && !isSupabaseAuthConfigured()) return null;
  if (!isSupabaseAuthConfigured()) throw new AuthenticationError("Autenticação obrigatória, mas o Supabase Auth não está configurado.", "AUTH_NOT_CONFIGURED");
  const supabase = await getSupabaseSessionServer();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw new AuthenticationError("Faça login para acessar esta operação.", "UNAUTHENTICATED");
  const email = data.user.email?.toLowerCase() ?? "";
  const admins = getAdminEmails();
  if (!admins.size) throw new AuthenticationError("Nenhum administrador foi configurado em VITRINE_ADMIN_EMAILS.", "AUTH_NOT_CONFIGURED");
  if (!email || !admins.has(email)) throw new AuthenticationError("Seu usuário não possui acesso administrativo.", "FORBIDDEN");
  return data.user;
}

