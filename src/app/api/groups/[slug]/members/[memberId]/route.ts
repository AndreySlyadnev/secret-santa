import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonOk, jsonErr } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function DELETE(
  req: NextRequest,
  ctx: { params: Promise<{ slug: string; memberId: string }> },
) {
  const { slug, memberId } = await ctx.params;
  const key = new URL(req.url).searchParams.get("key") || "";

  const group = await prisma.group.findUnique({ where: { slug } });
  if (!group) return jsonErr("Группа не найдена", 404);
  if (group.organizerToken !== key) return jsonErr("Неверный ключ организатора", 403);

  const member = await prisma.member.findFirst({
    where: { id: memberId, groupId: group.id },
    select: { id: true },
  });
  if (!member) return jsonErr("Участник не найден", 404);

  await prisma.member.delete({ where: { id: member.id } });

  // Состав изменился — сбрасываем жеребьёвку.
  await prisma.assignment.deleteMany({ where: { groupId: group.id } });
  await prisma.group.update({ where: { id: group.id }, data: { status: "collecting" } });

  return jsonOk({});
}
