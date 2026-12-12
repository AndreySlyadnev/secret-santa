import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { BrandLockup, GiftMark, SecretSeal } from "@/components/HolidayMarks";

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
    <>
      <header className="app-masthead">
        <div className="app-masthead-inner">
          <BrandLockup compact />
          <span className="app-masthead-note">Страница группы</span>
        </div>
      </header>

      <main className="participant-shell text-center">
        <GiftMark compact />
        <p className="mt-5 text-xs font-extrabold uppercase tracking-[0.14em] text-red-600">Новогодний обмен подарками</p>
        <h1 className="display-face mt-2 text-4xl text-slate-900 sm:text-5xl">{group.name}</h1>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {group.budget && <span className="meta-pill">Бюджет: {group.budget}</span>}
          {group.deadline && <span className="meta-pill">Обмен: {group.deadline}</span>}
          <span className="meta-pill">{group._count.members} участников</span>
        </div>

        <section className="paper-card mt-7 p-6 sm:p-8">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-green-800">
            <SecretSeal />
          </div>
          <h2 className="display-face text-2xl text-slate-900">
            {group.status === "drawn" ? "Жеребьевка проведена" : "Собираем участников"}
          </h2>
          <p className="mx-auto mt-3 max-w-md leading-7 text-slate-600">
            {group.status === "drawn" ? (
              <>Откройте личную ссылку из письма или сообщения, чтобы узнать, для кого готовить подарок.</>
            ) : (
              <>Откройте личную ссылку, подтвердите участие и оставьте пожелания для своего Тайного Санты.</>
            )}
          </p>
          <p className="mt-5 border-t border-slate-200 pt-4 text-sm text-slate-500">
            Результат каждого участника доступен только по его персональной ссылке.
          </p>
        </section>

        <Link href="/" className="secondary-button mt-6">Создать свою группу</Link>
      </main>
    </>
  );
}
