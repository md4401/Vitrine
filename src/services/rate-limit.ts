import "server-only";
import { createHash } from "node:crypto";
import { getSupabaseAdmin } from "@/persistence/supabase/server";
import { toPersistenceError } from "@/persistence/errors";

export class RateLimitError extends Error {
  constructor(public readonly retryAfterSeconds: number) {
    super("Limite temporário atingido. Aguarde antes de tentar novamente.");
    this.name = "RateLimitError";
  }
}

function requestIdentity(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const raw = forwarded || request.headers.get("x-real-ip") || "local";
  return createHash("sha256").update(raw).digest("hex").slice(0, 24);
}

export async function enforceRateLimit(request: Request, operation: string, limit: number, windowSeconds: number) {
  const key = `${operation}:${requestIdentity(request)}`;
  const { data, error } = await getSupabaseAdmin().rpc("consume_rate_limit", { p_key: key, p_limit: limit, p_window_seconds: windowSeconds });
  if (error) throw toPersistenceError(error, "verificar o limite da operação");
  if (data !== true) throw new RateLimitError(windowSeconds);
}

