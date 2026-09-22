import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/persistence/supabase/server";
import { apiError } from "../_shared";
import { requireAdminUser } from "@/services/auth";
import { enforceRateLimit } from "@/services/rate-limit";

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const maxBytes = 10 * 1024 * 1024;

export async function POST(request: Request) {
  try {
    await requireAdminUser();
    await enforceRateLimit(request, "media_upload", 100, 3600);
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ ok: false, error: "Selecione uma imagem." }, { status: 422 });
    if (!allowedTypes.has(file.type)) return NextResponse.json({ ok: false, error: "Use JPG, PNG, WebP ou AVIF." }, { status: 422 });
    if (file.size > maxBytes) return NextResponse.json({ ok: false, error: "A imagem deve ter no máximo 10 MB." }, { status: 422 });

    const extension = file.name.split(".").pop()?.replace(/[^a-z0-9]/gi, "").toLowerCase() || "jpg";
    const path = `${new Date().getUTCFullYear()}/${crypto.randomUUID()}.${extension}`;
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.storage.from("business-media").upload(path, file, { contentType: file.type, upsert: false });
    if (error) throw error;
    const { data } = supabase.storage.from("business-media").getPublicUrl(path);
    return NextResponse.json({ ok: true, url: data.publicUrl }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
