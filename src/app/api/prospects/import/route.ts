import { NextResponse } from "next/server";
import { importProspectsSchema } from "@/domain/prospecting";
import { businessRepository } from "@/persistence/business-repository";
import { candidateToBusiness } from "@/services/prospecting";
import { apiError, readJson } from "../../_shared";
import { requireAdminUser } from "@/services/auth";

export async function POST(request: Request) {
  try {
    await requireAdminUser();
    const { candidates } = importProspectsSchema.parse(await readJson(request));
    const businesses = [];
    const duplicates = [];

    for (const candidate of candidates) {
      const existing = await businessRepository.getByGooglePlaceId(candidate.externalId);
      if (existing) {
        duplicates.push(existing);
        continue;
      }
      businesses.push(await businessRepository.create(candidateToBusiness(candidate)));
    }

    return NextResponse.json({ ok: true, businesses, duplicates }, { status: businesses.length ? 201 : 200 });
  } catch (error) {
    return apiError(error);
  }
}
