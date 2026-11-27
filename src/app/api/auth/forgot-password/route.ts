import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { prisma } from "@/lib/prisma";
import { forgotPasswordSchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "E-mail inválido." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email },
    });

    let devResetToken: string | undefined;

    if (user) {
      const token = crypto.randomBytes(24).toString("hex");
      const expires = new Date(Date.now() + 1000 * 60 * 60); // 1 hour

      await prisma.user.update({
        where: { id: user.id },
        data: {
          resetToken: token,
          resetTokenExp: expires,
        },
      });

      if (process.env.NODE_ENV !== "production") {
        devResetToken = token;
      }
    }

    return NextResponse.json({
      message:
        "Se o e-mail estiver cadastrado, você receberá as instruções para redefinir sua senha.",
      ...(devResetToken ? { devResetToken } : {}),
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json({ error: "Erro ao solicitar recuperação." }, { status: 500 });
  }
}
