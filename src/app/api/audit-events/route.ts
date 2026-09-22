import { NextResponse } from "next/server";
import { z } from "zod";
import { auditEventRepository } from "@/persistence/audit-event-repository";
import { requireAdminUser } from "@/services/auth";
import { apiError } from "../_shared";

const querySchema = z.object({
  entityType: z.string().max(100).optional(),
  entityId: z.string().uuid().optional(),
  limit: z.coerce.number().int().min(1).max(200).optional(),
});

export async function GET(request: Request) {
  try {
    await requireAdminUser();
    const filters = querySchema.parse(Object.fromEntries(new URL(request.url).searchParams));
    return NextResponse.json({ ok: true, events: await auditEventRepository.list(filters) });
  } catch (error) {
    return apiError(error);
  }
}

