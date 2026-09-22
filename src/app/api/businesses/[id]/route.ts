import { NextResponse } from "next/server";
import { businessInputSchema } from "@/domain/business";
import { businessRepository } from "@/persistence/business-repository";
import { apiError, readJson } from "../../_shared";
import { requireAdminUser } from "@/services/auth";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  try {
    await requireAdminUser();
    const business = await businessRepository.getById((await params).id);
    if (!business) return NextResponse.json({ ok: false, error: "Negócio não encontrado." }, { status: 404 });
    return NextResponse.json({ ok: true, business });
  } catch (error) {
    return apiError(error);
  }
}

export async function PATCH(request: Request, { params }: Context) {
  try {
    await requireAdminUser();
    const business = await businessRepository.update((await params).id, businessInputSchema.parse(await readJson(request)));
    return NextResponse.json({ ok: true, business });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  try {
    await requireAdminUser();
    await businessRepository.delete((await params).id);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return apiError(error);
  }
}
