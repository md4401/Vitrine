"use client";

import { useState } from "react";
import { Loader2, LockKeyhole } from "lucide-react";
import { getSupabaseBrowser } from "@/persistence/supabase/browser";

export function LoginForm({ configured, nextPath, initialError = "" }: { configured: boolean; nextPath: string; initialError?: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError);

  async function signIn(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { error: signInError } = await getSupabaseBrowser().auth.signInWithPassword({ email, password });
      if (signInError) throw signInError;
      const safeNextPath = nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/";
      window.location.assign(safeNextPath);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível entrar.");
    } finally {
      setLoading(false);
    }
  }

  return <form className="login-card" onSubmit={signIn}>
    <span className="login-icon"><LockKeyhole size={20} /></span>
    <div><span className="eyebrow">acesso interno</span><h1>Entre no Vitrine</h1><p>Use um usuário autorizado no Supabase para acessar negócios, projetos e prospecção.</p></div>
    {!configured && <div className="login-warning">Configure as variáveis públicas do Supabase Auth antes de usar o login.</div>}
    {error && <div className="login-error" role="alert">{error}</div>}
    <label><span>E-mail</span><input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required disabled={!configured} /></label>
    <label><span>Senha</span><input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required disabled={!configured} /></label>
    <button disabled={!configured || loading}>{loading ? <Loader2 className="spin" size={16} /> : <LockKeyhole size={16} />}{loading ? "Entrando" : "Entrar"}</button>
  </form>;
}
