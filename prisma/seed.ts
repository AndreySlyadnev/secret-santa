import { PrismaClient } from "@prisma/client";
import { generateSlug, generateToken } from "../src/lib/tokens";
import { derangement } from "../src/lib/assign";

const prisma = new PrismaClient();
const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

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
      status: "collecting",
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
  console.log(`Группа:            ${base}/g/${group.slug}`);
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
