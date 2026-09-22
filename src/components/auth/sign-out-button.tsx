"use client";

import { LogOut } from "lucide-react";

export function SignOutButton() {
  async function signOut() {
    const response = await fetch("/api/auth/logout", { method: "POST" });
    if (response.redirected) window.location.assign(response.url);
  }
  return <button className="icon-button auth-signout" onClick={signOut} aria-label="Sair" title="Sair"><LogOut size={15} /></button>;
}

