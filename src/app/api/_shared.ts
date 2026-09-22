import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { PersistenceError } from "@/persistence/errors";
import { AuthenticationError } from "@/services/auth";
import { RateLimitError } from "@/services/rate-limit";

export function apiError(error: unknown) {
  if (error instanceof ZodError) {
    return NextResponse.json({ ok: false, error: "Os dados enviados são inválidos.", fields: error.flatten().fieldErrors }, { status: 422 });
  }
  if (error instanceof PersistenceError && error.code === "NOT_FOUND") {
    return NextResponse.json({ ok: false, error: error.message }, { status: 404 });
  }
  if (error instanceof AuthenticationError) {
    const status = error.code === "UNAUTHENTICATED" ? 401 : error.code === "FORBIDDEN" ? 403 : 503;
    return NextResponse.json({ ok: false, error: error.message }, { status });
  }
  if (error instanceof RateLimitError) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 429, headers: { "Retry-After": String(error.retryAfterSeconds) } });
  }
  const message = error instanceof Error ? error.message : "Erro interno inesperado.";
  const configurationError = message.includes("Supabase não configurado") || message.includes("Google Places não configurado");
  return NextResponse.json(
    { ok: false, error: configurationError ? message : "Não foi possível concluir a operação.", detail: process.env.NODE_ENV === "development" ? message : undefined },
    { status: configurationError ? 503 : 500 },
  );
}

export async function readJson(request: Request) {
  try {
    return await request.json();
  } catch {
    throw new ZodError([]);
  }
}
