import { NextResponse } from "next/server";
import { importLeadFileSchema } from "@/domain/prospecting";
import { businessRepository } from "@/persistence/business-repository";
import { importedLeadToBusiness } from "@/services/prospecting";
import { requireAdminUser } from "@/services/auth";
import { apiError, readJson } from "../../_shared";

function normalize(value: string) {
  return value.replace(/\D/g, "");
}

export async function POST(request: Request) {
  try {
    await requireAdminUser();
    const { leads } = importLeadFileSchema.parse(await readJson(request));
    const current = await businessRepository.list();
    const created = [];
    const duplicates: Array<{ name: string; reason: string }> = [];
    for (const lead of leads) {
      const duplicate = current.find((business) =>
        (lead.website && business.website && new URL(lead.website).hostname === new URL(business.website).hostname)
        || (normalize(lead.phone).length >= 8 && normalize(lead.phone) === normalize(business.phone))
        || (lead.name.toLocaleLowerCase("pt-BR") === business.name.toLocaleLowerCase("pt-BR") && lead.city.toLocaleLowerCase("pt-BR") === business.city.toLocaleLowerCase("pt-BR")),
      );
      if (duplicate) {
        duplicates.push({ name: lead.name, reason: `Possível duplicata de ${duplicate.name}.` });
        continue;
      }
      const business = await businessRepository.create(importedLeadToBusiness(lead));
      created.push(business);
      current.push(business);
    }
    return NextResponse.json({ ok: true, businesses: created, duplicates }, { status: created.length ? 201 : 200 });
  } catch (error) {
    return apiError(error);
  }
}

