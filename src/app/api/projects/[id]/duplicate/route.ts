import { NextResponse } from "next/server";
import { projectRepository } from "@/persistence/project-repository";
import { duplicateSiteProject } from "@/services/project-service";
import { apiError } from "../../../_shared";
import { requireAdminUser } from "@/services/auth";

type Context = { params: Promise<{ id: string }> };

export async function POST(_request: Request, { params }: Context) {
  try {
    await requireAdminUser();
    const current = await projectRepository.getById((await params).id);
    if (!current) return NextResponse.json({ ok: false, error: "Projeto não encontrado." }, { status: 404 });
    const project = await duplicateSiteProject(current, { projects: projectRepository });
    return NextResponse.json({ ok: true, project }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
