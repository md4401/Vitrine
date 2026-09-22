import { NextResponse } from "next/server";
import { projectRepository } from "@/persistence/project-repository";
import { projectVersionRepository } from "@/persistence/project-version-repository";
import { requireAdminUser } from "@/services/auth";
import { apiError } from "../../../../../_shared";

type Context = { params: Promise<{ id: string; version: string }> };

export async function POST(_request: Request, { params }: Context) {
  try {
    await requireAdminUser();
    const { id, version: rawVersion } = await params;
    const versionNumber = Number(rawVersion);
    if (!Number.isInteger(versionNumber) || versionNumber < 1) return NextResponse.json({ ok: false, error: "Versão inválida." }, { status: 422 });
    const [current, snapshot] = await Promise.all([projectRepository.getById(id), projectVersionRepository.get(id, versionNumber)]);
    if (!current || !snapshot) return NextResponse.json({ ok: false, error: "Projeto ou versão não encontrado." }, { status: 404 });
    const project = await projectRepository.update(id, {
      businessId: current.businessId,
      name: snapshot.name,
      slug: current.slug,
      status: "draft",
      templateId: snapshot.templateId,
      style: snapshot.style,
      primaryColor: snapshot.primaryColor,
      content: snapshot.content,
      contentMetadata: snapshot.contentMetadata,
      publishedUrl: "",
    });
    return NextResponse.json({ ok: true, project, restoredFromVersion: versionNumber });
  } catch (error) {
    return apiError(error);
  }
}

