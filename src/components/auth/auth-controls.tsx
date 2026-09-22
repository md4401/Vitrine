"use client";

import { useEffect, useState } from "react";
import { SignOutButton } from "./sign-out-button";

export function AuthControls() {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const task = window.setTimeout(() => {
      void fetch("/api/config", { cache: "no-store" })
        .then((response) => response.json())
        .then((result: { authConfigured?: boolean }) => setEnabled(result.authConfigured === true))
        .catch(() => undefined);
    }, 0);
    return () => window.clearTimeout(task);
  }, []);
  return enabled ? <SignOutButton /> : null;
}

