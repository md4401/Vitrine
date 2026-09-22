import { NextResponse } from "next/server";
import { createProjectRequestSchema } from "@/domain/api";
import { businessRepository } from "@/persistence/business-repository";
import { projectRepository } from "@/persistence/project-repository";
import { createSiteProject } from "@/services/project-service";
import { apiError, readJson } from "../_shared";
import { requireAdminUser } from "@/services/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdminUser();
    const projects = await projectRepository.list();
    return NextResponse.json({ ok: true, projects });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdminUser();
    const body = createProjectRequestSchema.parse(await readJson(request));
    const result = await createSiteProject(body.business, { businesses: businessRepository, projects: projectRepository }, body);
    return NextResponse.json({ ok: true, ...result }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
