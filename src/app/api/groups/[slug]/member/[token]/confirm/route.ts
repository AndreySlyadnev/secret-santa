import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonOk, jsonErr } from "@/lib/http";
import { confirmSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ slug: string; token: string }> },
) {
  const { slug, token } = await ctx.params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonErr("Некорректный запрос");
  }

  const parsed = confirmSchema.safeParse(body);
  if (!parsed.success) {
    return jsonErr(parsed.error.issues[0]?.message || "Некорректные данные");
  }

  const member = await prisma.member.findUnique({
    where: { token },
    include: { group: true },
  });
  if (!member || member.group.slug !== slug) {
    return jsonErr("Ссылка недействительна или была удалена", 404);
  }

  await prisma.member.update({
    where: { id: member.id },
    data: { name: parsed.data.name, confirmedAt: member.confirmedAt ?? new Date() },
  });

  return jsonOk({ name: parsed.data.name, confirmed: true });
}
