import { NextResponse } from "next/server";
import { businessRepository } from "@/persistence/business-repository";
import { projectRepository } from "@/persistence/project-repository";
import { createSiteProject } from "@/services/project-service";
import { businessToPreview } from "@/services/transformations";
import { presentationForBusiness } from "@/services/prospecting";
import { apiError } from "../../../_shared";
import { requireAdminUser } from "@/services/auth";

type Context = { params: Promise<{ id: string }> };

export async function POST(_request: Request, { params }: Context) {
  try {
    await requireAdminUser();
    const businessId = (await params).id;
    const business = await businessRepository.getById(businessId);
    if (!business) return NextResponse.json({ ok: false, error: "Negócio não encontrado." }, { status: 404 });

    const existing = await projectRepository.listByBusinessId(businessId);
    if (existing[0]) return NextResponse.json({ ok: true, project: existing[0], reused: true });

    const preview = businessToPreview(business, presentationForBusiness(business));
    const result = await createSiteProject(preview, { businesses: businessRepository, projects: projectRepository }, {
      businessId,
      projectName: `Preview de ${business.name}`,
    });
    return NextResponse.json({ ok: true, ...result, reused: false }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
