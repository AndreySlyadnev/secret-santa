import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonOk, jsonErr } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  ctx: { params: Promise<{ slug: string }> },
) {
  const { slug } = await ctx.params;
  const group = await prisma.group.findUnique({
    where: { slug },
    select: {
      name: true,
      budget: true,
      deadline: true,
      status: true,
      _count: { select: { members: true } },
    },
  });

  if (!group) return jsonErr("Группа не найдена", 404);

  return jsonOk({
    name: group.name,
    budget: group.budget,
    deadline: group.deadline,
    status: group.status,
    memberCount: group._count.members,
  });
}
