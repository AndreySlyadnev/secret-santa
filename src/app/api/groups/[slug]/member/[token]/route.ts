import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonOk, jsonErr } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  ctx: { params: Promise<{ slug: string; token: string }> },
) {
  const { slug, token } = await ctx.params;

  const member = await prisma.member.findUnique({
    where: { token },
    include: { group: true },
  });
  if (!member || member.group.slug !== slug) {
    return jsonErr("Ссылка недействительна или была удалена", 404);
  }

  const drawn = member.group.status === "drawn";
  let receiver: { name: string; wishlist: string | null } | null = null;

  if (drawn) {
    const assignment = await prisma.assignment.findFirst({
      where: { groupId: member.group.id, giverId: member.id },
      orderBy: { round: "desc" },
      include: { receiver: { select: { name: true, wishlist: true } } },
    });
    if (assignment) {
      receiver = {
        name: assignment.receiver.name,
        wishlist: assignment.receiver.wishlist,
      };
    }
  }

  return jsonOk({
    groupName: member.group.name,
    budget: member.group.budget,
    deadline: member.group.deadline,
    name: member.name,
    confirmed: !!member.confirmedAt,
    wishlist: member.wishlist,
    drawn,
    receiver,
  });
}
