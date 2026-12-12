import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonOk, jsonErr } from "@/lib/http";
import { organizerKeySchema } from "@/lib/validation";
import { sendEmail } from "@/lib/email";
import { inviteEmail, participantUrl } from "@/lib/mail";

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
    where: { groupId: group.id, confirmedAt: null, email: { not: null } },
    select: { id: true, name: true, email: true, token: true },
  });

  const results: Array<{ email: string; ok: boolean; error?: string }> = [];
  await Promise.all(
    members.map(async (m) => {
      const { subject, html } = inviteEmail(group.name, participantUrl(slug, m.token));
      const res = await sendEmail(m.email as string, subject, html);
      results.push({ email: m.email as string, ok: res.ok, error: res.error });
    }),
  );

  return jsonOk({ sent: results.filter((r) => r.ok).length, results });
}
