import { NextResponse } from "next/server";
import { businessInputSchema, businessListQuerySchema } from "@/domain/business";
import { businessRepository } from "@/persistence/business-repository";
import { apiError, readJson } from "../_shared";
import { requireAdminUser } from "@/services/auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await requireAdminUser();
    const url = new URL(request.url);
    const query = businessListQuerySchema.parse(Object.fromEntries(url.searchParams));
    const result = await businessRepository.listPage(query);
    return NextResponse.json({ ok: true, ...result, pagination: { page: query.page, pageSize: query.pageSize, total: result.total, pages: Math.ceil(result.total / query.pageSize) } });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdminUser();
    const business = await businessRepository.create(businessInputSchema.parse(await readJson(request)));
    return NextResponse.json({ ok: true, business }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
