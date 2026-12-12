import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonOk, jsonErr } from "@/lib/http";
import { buildAssignments } from "@/lib/assign";
import { organizerKeySchema } from "@/lib/validation";
import { sendEmail } from "@/lib/email";
import { drawnEmail, participantUrl } from "@/lib/mail";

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

  const parsed = organizerKeySchema.safeParse(body);
  if (!parsed.success) return jsonErr("Некорректные данные");
  const { key } = parsed.data;

  const group = await prisma.group.findUnique({ where: { slug } });
  if (!group) return jsonErr("Группа не найдена", 404);
  if (group.organizerToken !== key) return jsonErr("Неверный ключ организатора", 403);

  const members = await prisma.member.findMany({
    where: { groupId: group.id },
    select: { id: true, name: true, email: true, token: true },
  });

  if (members.length < 3) {
    return jsonErr("Для жеребьёвки нужно минимум 3 участника", 400);
  }

  const last = await prisma.assignment.findFirst({
    where: { groupId: group.id },
    orderBy: { round: "desc" },
    select: { round: true },
  });
  const round = (last?.round ?? 0) + 1;

  const pairs = buildAssignments(members.map((m) => m.id));

  await Promise.all(
    pairs.map((p) =>
      prisma.assignment.create({
        data: { groupId: group.id, round, giverId: p.giverId, receiverId: p.receiverId },
      }),
    ),
  );

  await prisma.group.update({ where: { id: group.id }, data: { status: "drawn" } });

  // Рассылка уведомлений (ошибки не блокируют ответ).
  const emailResults: Array<{ email: string; ok: boolean }> = [];
  await Promise.all(
    members.map(async (m) => {
      if (!m.email) return;
      const { subject, html } = drawnEmail(group.name, participantUrl(slug, m.token));
      const res = await sendEmail(m.email, subject, html);
      emailResults.push({ email: m.email, ok: res.ok });
    }),
  );

  return jsonOk({
    round,
    memberCount: members.length,
    emailed: emailResults.length,
  });
}
