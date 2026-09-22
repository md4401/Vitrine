import { NextResponse } from "next/server";
import { agentRunInputSchema } from "@/domain/agent";
import { agentRunRepository } from "@/persistence/agent-run-repository";
import { apiError, readJson } from "../_shared";
import { requireAdminUser } from "@/services/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdminUser();
    return NextResponse.json({ ok: true, runs: await agentRunRepository.list() });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdminUser();
    const run = await agentRunRepository.create(agentRunInputSchema.parse(await readJson(request)));
    return NextResponse.json({ ok: true, run }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
