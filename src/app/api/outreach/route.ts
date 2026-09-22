import { NextResponse } from "next/server";
import { createOutreachSchema, outreachInputSchema } from "@/domain/prospecting";
import { businessRepository } from "@/persistence/business-repository";
import { outreachRepository } from "@/persistence/outreach-repository";
import { projectRepository } from "@/persistence/project-repository";
import { buildOutreachDraft } from "@/services/prospecting";
import { apiError, readJson } from "../_shared";
import { requireAdminUser } from "@/services/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdminUser();
    return NextResponse.json({ ok: true, outreach: await outreachRepository.list() });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdminUser();
    const body = createOutreachSchema.parse(await readJson(request));
    const business = await businessRepository.getById(body.businessId);
    if (!business) return NextResponse.json({ ok: false, error: "Negócio não encontrado." }, { status: 404 });

    const history = await outreachRepository.listByBusinessId(business.id);
    if (history.some((item) => item.status === "do_not_contact")) {
      return NextResponse.json({ ok: false, error: "Este negócio está na lista de não contatar." }, { status: 409 });
    }
    const openItem = history.find((item) => ["needs_review", "approved", "contacted", "replied", "interested"].includes(item.status));
    if (openItem) return NextResponse.json({ ok: true, outreach: openItem, reused: true });

    const project = body.projectId ? await projectRepository.getById(body.projectId) : null;
    if (project && project.businessId !== business.id) {
      return NextResponse.json({ ok: false, error: "O preview não pertence a este negócio." }, { status: 409 });
    }
    const origin = new URL(request.url).origin;
    const previewUrl = project ? `${origin}/p/${project.slug}` : undefined;
    const outreach = await outreachRepository.create(outreachInputSchema.parse({
      businessId: business.id,
      projectId: project?.id ?? null,
      status: "needs_review",
      channel: body.channel ?? "not_selected",
      contactPermission: body.contactPermission ?? "unknown",
      recipient: body.recipient ?? "",
      message: body.message || buildOutreachDraft(business, previewUrl),
      notes: body.notes ?? "",
      sentAt: null,
      repliedAt: null,
    }));
    return NextResponse.json({ ok: true, outreach }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
