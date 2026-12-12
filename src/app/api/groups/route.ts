import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonOk, jsonErr } from "@/lib/http";
import { generateSlug, generateToken } from "@/lib/tokens";
import { createGroupSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonErr("Некорректный запрос");
  }

  const parsed = createGroupSchema.safeParse(body);
  if (!parsed.success) {
    return jsonErr(parsed.error.issues[0]?.message || "Некорректные данные");
  }
  const { name, organizerName, organizerEmail, budget, deadline } = parsed.data;

  // Генерируем уникальный slug (с повторной попыткой при коллизии).
  let slug = generateSlug();
  for (let i = 0; i < 10; i++) {
    const exists = await prisma.group.findUnique({ where: { slug }, select: { id: true } });
    if (!exists) break;
    slug = generateSlug();
  }

  const organizerToken = generateToken();

  await prisma.group.create({
    data: {
      name,
      slug,
      organizerToken,
      budget: budget || null,
      deadline: deadline || null,
      members: {
        create: {
          name: organizerName,
          email: organizerEmail || null,
          token: generateToken(),
        },
      },
    },
  });

  return jsonOk({
    slug,
    organizerToken,
    adminPath: `/g/${slug}/admin?key=${encodeURIComponent(organizerToken)}`,
    groupPath: `/g/${slug}`,
  });
}
