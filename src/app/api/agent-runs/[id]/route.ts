import { NextResponse } from "next/server";
import { agentRunInputSchema } from "@/domain/agent";
import { agentRunRepository } from "@/persistence/agent-run-repository";
import { apiError, readJson } from "../../_shared";
import { requireAdminUser } from "@/services/auth";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  try {
    await requireAdminUser();
    const run = await agentRunRepository.getById((await params).id);
    if (!run) return NextResponse.json({ ok: false, error: "Execução não encontrada." }, { status: 404 });
    return NextResponse.json({ ok: true, run });
  } catch (error) {
    return apiError(error);
  }
}

export async function PUT(request: Request, { params }: Context) {
  try {
    await requireAdminUser();
    const run = await agentRunRepository.update((await params).id, agentRunInputSchema.parse(await readJson(request)));
    return NextResponse.json({ ok: true, run });
  } catch (error) {
    return apiError(error);
  }
}
