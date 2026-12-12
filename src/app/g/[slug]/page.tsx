import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function GroupLandingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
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

  if (!group) notFound();

  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-4 py-12 text-center">
      <Image src="/gift.png" alt="Подарок" width={80} height={80} className="mx-auto mb-4 h-20 w-20 object-contain mix-blend-multiply" />
      <h1 className="text-3xl font-extrabold text-slate-900">{group.name}</h1>
      {group.budget && <p className="mt-2 text-slate-600">Бюджет: {group.budget}</p>}
      {group.deadline && <p className="text-slate-600">Обмен: {group.deadline}</p>}

      <div className="mt-6 w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-slate-700">
          {group.status === "drawn" ? (
            <>Жеребьёвка проведена! Откройте свою личную ссылку из письма или сообщения, чтобы узнать получателя.</>
          ) : (
            <>Участников: {group._count.members}. Откройте свою личную ссылку, чтобы подтвердить участие и написать пожелания.</>
          )}
        </p>
        <p className="mt-3 text-sm text-slate-500">
          Это страница группы. Свой результат видит каждый только по персональной ссылке.
        </p>
      </div>

      <Link href="/" className="mt-6 text-sm font-medium text-red-600 hover:text-red-700">
        ← Создать свою группу
      </Link>
    </main>
  );
}
