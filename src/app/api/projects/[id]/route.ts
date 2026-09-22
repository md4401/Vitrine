import { NextResponse } from "next/server";
import { updateProjectRequestSchema } from "@/domain/api";
import { businessRepository } from "@/persistence/business-repository";
import { projectRepository } from "@/persistence/project-repository";
import { updateSiteProject } from "@/services/project-service";
import { apiError, readJson } from "../../_shared";
import { requireAdminUser } from "@/services/auth";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  try {
    await requireAdminUser();
    const project = await projectRepository.getById((await params).id);
    if (!project) return NextResponse.json({ ok: false, error: "Projeto não encontrado." }, { status: 404 });
    return NextResponse.json({ ok: true, project });
  } catch (error) {
    return apiError(error);
  }
}

export async function PATCH(request: Request, { params }: Context) {
  try {
    await requireAdminUser();
    const id = (await params).id;
    const current = await projectRepository.getById(id);
    if (!current) return NextResponse.json({ ok: false, error: "Projeto não encontrado." }, { status: 404 });
    const body = updateProjectRequestSchema.parse(await readJson(request));
    const result = await updateSiteProject(current, body.business, { businesses: businessRepository, projects: projectRepository }, body);
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  try {
    await requireAdminUser();
    await projectRepository.delete((await params).id);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return apiError(error);
  }
}
