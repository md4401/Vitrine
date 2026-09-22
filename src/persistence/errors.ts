export class PersistenceError extends Error {
  constructor(
    message: string,
    public readonly code = "PERSISTENCE_ERROR",
    public readonly cause?: unknown,
  ) {
    super(message);
    this.name = "PersistenceError";
  }
}

export function toPersistenceError(error: unknown, action: string) {
  if (error instanceof PersistenceError) return error;
  const detail = error instanceof Error ? error.message : "Erro desconhecido";
  return new PersistenceError(`Não foi possível ${action}. ${detail}`, "SUPABASE_ERROR", error);
}
