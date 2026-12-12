// Создаёт демо-группу через Prisma Client (query-engine грузится как нативный
// модуль, без spawn), чтобы проверить рантайм и получить готовые ссылки.
import { PrismaClient } from "@prisma/client";
import { randomBytes, randomInt } from "node:crypto";

const prisma = new PrismaClient();
const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

function generateToken(bytes = 24) {
  return randomBytes(bytes).toString("base64url");
}
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
function generateSlug(length = 6) {
  let out = "";
  for (let i = 0; i < length; i++) out += ALPHABET[randomInt(ALPHABET.length)];
  return out;
}
function derangement(n, rng = Math.random) {
  if (n < 2) throw new Error("нужно минимум 2 участника");
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  const fixed = [];
  for (let i = 0; i < n; i++) if (a[i] === i) fixed.push(i);
  if (fixed.length === 1) {
    const x = fixed[0];
    let j = Math.floor(rng() * (n - 1));
    if (j >= x) j += 1;
    [a[x], a[j]] = [a[j], a[x]];
  } else if (fixed.length > 1) {
    for (let k = 0; k < fixed.length; k++) {
      a[fixed[k]] = fixed[(k + 1) % fixed.length];
    }
  }
  return a;
}

const PEOPLE = [
  { name: "Аня", wishlist: "Наушники или настольная лампа" },
  { name: "Боря", wishlist: "Кофе в зёрнах, тёмная обжарка" },
  { name: "Витя", wishlist: "Книга по истории или настольная игра" },
  { name: "Галя", wishlist: "Тёплый плед или ароматическая свеча" },
  { name: "Даша", wishlist: "Набор для чая или блокнот" },
];

async function main() {
  const slug = generateSlug();
  const organizerToken = generateToken();

  const group = await prisma.group.create({
    data: {
      name: "Новогодние посиделки",
      slug,
      organizerToken,
      budget: "до 2000 ₽",
      deadline: "28 декабря",
      members: {
        create: PEOPLE.map((p) => ({
          name: p.name,
          token: generateToken(),
          confirmedAt: new Date(),
          wishlist: p.wishlist,
        })),
      },
    },
    include: { members: true },
  });

  const members = group.members;
  const perm = derangement(members.length);
  await Promise.all(
    members.map((m, i) =>
      prisma.assignment.create({
        data: {
          groupId: group.id,
          round: 1,
          giverId: m.id,
          receiverId: members[perm[i]].id,
        },
      }),
    ),
  );
  await prisma.group.update({ where: { id: group.id }, data: { status: "drawn" } });

  console.log("\n=== Демо-группа создана ===");
  console.log(`Группа:             ${base}/g/${group.slug}`);
  console.log(`Панель организатора: ${base}/g/${group.slug}/admin?key=${organizerToken}`);
  console.log("Ссылки участников:");
  for (const m of members) {
    console.log(`  - ${m.name}: ${base}/g/${group.slug}/p/${m.token}`);
  }
  console.log("===========================\n");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
