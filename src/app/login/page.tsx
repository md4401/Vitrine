import { LoginForm } from "@/components/auth/login-form";
import { isSupabaseAuthConfigured } from "@/persistence/supabase/auth-config";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const query = await searchParams;
  const nextPath = query.next ?? "/";
  const initialError = query.error === "forbidden"
    ? "Este usuário existe, mas não está na lista de administradores autorizados."
    : query.error === "config"
      ? "A autenticação administrativa ainda não foi configurada completamente."
      : "";
  return <main className="login-page"><Link className="login-brand" href="/">vitrine</Link><LoginForm configured={isSupabaseAuthConfigured()} nextPath={nextPath} initialError={initialError} /></main>;
}
