import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonOk, jsonErr } from "@/lib/http";
import { generateToken } from "@/lib/tokens";
import { addMembersSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ slug: string }> },
) {
  const { slug } = await ctx.params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonErr("Некорректный запрос");
  }

  const parsed = addMembersSchema.safeParse(body);
  if (!parsed.success) {
    return jsonErr(parsed.error.issues[0]?.message || "Некорректные данные");
  }
  const { key, members } = parsed.data;

  const group = await prisma.group.findUnique({ where: { slug } });
  if (!group) return jsonErr("Группа не найдена", 404);
  if (group.organizerToken !== key) return jsonErr("Неверный ключ организатора", 403);

  const created = [];
  for (const m of members) {
    const member = await prisma.member.create({
      data: {
        groupId: group.id,
        name: m.name,
        email: m.email || null,
        token: generateToken(),
      },
    });
    created.push({ id: member.id, name: member.name, email: member.email, token: member.token });
  }

  // Если жеребьевка уже была — новый состав участников делает ее недействительной.
  if (group.status === "drawn") {
    await prisma.assignment.deleteMany({ where: { groupId: group.id } });
    await prisma.group.update({ where: { id: group.id }, data: { status: "collecting" } });
  }

  return jsonOk({ members: created });
}
