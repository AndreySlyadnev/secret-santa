import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonOk, jsonErr } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  ctx: { params: Promise<{ slug: string }> },
) {
  const { slug } = await ctx.params;
  const key = new URL(req.url).searchParams.get("key") || "";

  const group = await prisma.group.findUnique({ where: { slug } });
  if (!group) return jsonErr("Группа не найдена", 404);
  if (group.organizerToken !== key) return jsonErr("Неверный ключ организатора", 403);

  const members = await prisma.member.findMany({
    where: { groupId: group.id },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      name: true,
      email: true,
      token: true,
      confirmedAt: true,
      wishlist: true,
    },
  });

  const lastRound = await prisma.assignment.findFirst({
    where: { groupId: group.id },
    orderBy: { round: "desc" },
    select: { round: true },
  });

  // Важно: пары «кто кому дарит» здесь не отдаются.
  return jsonOk({
    name: group.name,
    budget: group.budget,
    deadline: group.deadline,
    status: group.status,
    round: lastRound?.round ?? null,
    members: members.map((m) => ({
      id: m.id,
      name: m.name,
      email: m.email,
      token: m.token,
      confirmed: !!m.confirmedAt,
      hasWishlist: !!m.wishlist,
    })),
  });
}
