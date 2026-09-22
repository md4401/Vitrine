import { NextResponse } from "next/server";
import { projectRepository } from "@/persistence/project-repository";
import { projectVersionRepository } from "@/persistence/project-version-repository";
import { requireAdminUser } from "@/services/auth";
import { apiError } from "../../../_shared";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  try {
    await requireAdminUser();
    const id = (await params).id;
    const project = await projectRepository.getById(id);
    if (!project) return NextResponse.json({ ok: false, error: "Projeto não encontrado." }, { status: 404 });
    return NextResponse.json({ ok: true, versions: await projectVersionRepository.list(id) });
  } catch (error) {
    return apiError(error);
  }
}

