import { NextResponse } from "next/server";
import { outreachInputSchema, updateOutreachSchema } from "@/domain/prospecting";
import { outreachRepository } from "@/persistence/outreach-repository";
import { apiError, readJson } from "../../_shared";
import { requireAdminUser } from "@/services/auth";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Context) {
  try {
    await requireAdminUser();
    const id = (await params).id;
    const current = await outreachRepository.getById(id);
    if (!current) return NextResponse.json({ ok: false, error: "Contato não encontrado." }, { status: 404 });
    const patch = updateOutreachSchema.parse(await readJson(request));
    const now = new Date().toISOString();
    const next = outreachInputSchema.parse({
      ...current,
      ...patch,
      sentAt: patch.status === "contacted" && !current.sentAt ? now : current.sentAt,
      repliedAt: ["replied", "interested", "declined"].includes(patch.status ?? "") && !current.repliedAt ? now : current.repliedAt,
    });
    if (next.channel === "whatsapp" && ["contacted", "replied", "interested"].includes(next.status) && next.contactPermission !== "granted") {
      return NextResponse.json({ ok: false, error: "Confirme a autorização antes de registrar um contato pelo WhatsApp." }, { status: 409 });
    }
    return NextResponse.json({ ok: true, outreach: await outreachRepository.update(id, next) });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  try {
    await requireAdminUser();
    await outreachRepository.delete((await params).id);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return apiError(error);
  }
}
