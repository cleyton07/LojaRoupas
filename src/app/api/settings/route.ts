import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { storeSettingsSchema } from "@/lib/validators";
import { getStoreSettings, updateStoreSettings } from "@/services/settings";

export async function GET() {
  try {
    const settings = await getStoreSettings();
    return NextResponse.json({ settings });
  } catch (error) {
    console.error("GET /api/settings error:", error);
    return NextResponse.json({ error: "Erro ao carregar configurações." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireAdmin();
    const body = await request.json();
    const parsed = storeSettingsSchema.safeParse({
      ...body,
      freeShippingThreshold: Number(body.freeShippingThreshold),
      standardShippingCost: Number(body.standardShippingCost),
      expressShippingCost: Number(body.expressShippingCost),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Configurações inválidas." },
        { status: 400 }
      );
    }

    const settings = await updateStoreSettings(parsed.data);
    return NextResponse.json({ settings });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")
    ) {
      return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
    }
    console.error("PATCH /api/settings error:", error);
    return NextResponse.json({ error: "Erro ao salvar configurações." }, { status: 500 });
  }
}
