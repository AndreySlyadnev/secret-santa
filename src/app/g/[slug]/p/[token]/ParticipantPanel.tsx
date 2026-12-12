"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { toDative, toGenitive } from "@/lib/russian";

type ParticipantData = {
  groupName: string;
  budget: string | null;
  deadline: string | null;
  name: string;
  confirmed: boolean;
  wishlist: string | null;
  drawn: boolean;
  receiver: { name: string; wishlist: string | null } | null;
};

export default function ParticipantPanel({
  slug,
  token,
}: {
  slug: string;
  token: string;
}) {
  const [data, setData] = useState<ParticipantData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  const [name, setName] = useState("");
  const [wishlist, setWishlist] = useState("");
  const [wishlistSaved, setWishlistSaved] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch(`/api/groups/${slug}/member/${token}`);
    const j = await res.json();
    if (!res.ok || !j.ok) {
      setError(j.error || "Не удалось загрузить страницу");
      setLoading(false);
      return;
    }
    setData(j);
    setName(j.name);
    setWishlist(j.wishlist || "");
    setLoading(false);
  }, [slug, token]);

  useEffect(() => {
    load();
  }, [load]);

  function flash(msg: string) {
    setNotice(msg);
    setTimeout(() => setNotice(""), 4000);
  }

  async function confirm() {
    if (!name.trim()) return;
    setBusy(true);
    const res = await fetch(`/api/groups/${slug}/member/${token}/confirm`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim() }),
    });
    const j = await res.json();
    setBusy(false);
    if (!res.ok || !j.ok) {
      flash(j.error || "Не удалось подтвердить участие");
      return;
    }
    load();
  }

  async function saveWishlist() {
    setBusy(true);
    const res = await fetch(`/api/groups/${slug}/member/${token}/wishlist`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ wishlist }),
    });
    const j = await res.json();
    setBusy(false);
    if (!res.ok || !j.ok) {
      flash(j.error || "Не удалось сохранить пожелания");
      return;
    }
    setWishlistSaved(true);
    flash("Пожелания сохранены");
    setTimeout(() => setWishlistSaved(false), 3000);
  }

  const inputCls =
    "w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-900 placeholder-slate-400 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-200";
  const btnPrimary =
    "rounded-lg bg-red-600 px-4 py-2.5 font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60";

  if (loading) {
    return <Centered>Загружаем…</Centered>;
  }

  if (error) {
    return (
      <Centered>
        <div className="rounded-xl border border-red-200 bg-red-50 px-6 py-4 text-red-700">{error}</div>
      </Centered>
    );
  }

  const d = data!;

  return (
    <main className="mx-auto max-w-xl px-4 py-6 sm:py-10">
      <header className="mb-6 text-center">
        <Image src="/gift.png" alt="Подарок" width={64} height={64} className="mx-auto mb-2 h-14 w-14 object-contain mix-blend-multiply sm:h-16 sm:w-16" />
        <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">{d.groupName}</h1>
        {(d.budget || d.deadline) && (
          <p className="mt-1 text-sm text-slate-500">
            {d.budget && <>Бюджет: {d.budget}</>}
            {d.budget && d.deadline && " · "}
            {d.deadline && <>Обмен: {d.deadline}</>}
          </p>
        )}
      </header>

      {notice && (
        <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-2 text-sm text-green-700">
          {notice}
        </div>
      )}

      {!d.confirmed ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="mb-4 text-lg font-bold text-slate-800">Подтвердите участие</h2>
          <p className="mb-4 text-sm text-slate-600">
            Это вы? Подтвердите имя — так вас увидят в жеребьёвке.
          </p>
          <label className="mb-1 block text-sm text-slate-600">Ваше имя</label>
          <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="Ваше имя" />
          <button onClick={confirm} disabled={busy || !name.trim()} className={`${btnPrimary} mt-4 w-full`}>
            Подтвердить
          </button>
        </section>
      ) : (
        <>
          <p className="mb-6 text-center text-lg font-medium text-slate-700 sm:text-xl">
            Привет, <span className="font-semibold text-slate-900">{d.name}</span>!
          </p>

          {d.drawn && d.receiver ? (
            <section className="festive-card-bg mb-6 overflow-hidden rounded-2xl border border-green-200 shadow-sm">
              <div className="garland-strip" aria-hidden="true" />
              <div className="px-5 py-6 text-center sm:px-7">
                <p className="text-sm font-medium uppercase tracking-wide text-green-700">
                  Ты даришь подарок
                </p>
                <p className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">{toDative(d.receiver.name)}</p>
                {d.receiver.wishlist ? (
                  <div className="mt-4 rounded-xl bg-white/70 px-4 py-3 text-left">
                    <p className="text-sm font-semibold text-slate-600">Пожелания {toGenitive(d.receiver.name)}</p>
                    <p className="mt-1 text-slate-800">
                      {d.receiver.wishlist}
                      <span className="text-slate-500">, но ты можешь подарить и что-то своё, ведь главное — внимание</span>
                    </p>
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-slate-500">Пожелания пока не указаны — проявите фантазию.</p>
                )}
                <p className="mt-4 flex flex-wrap items-center justify-center gap-2 text-base font-medium text-slate-500">
                  <Image
                    src="/santa-shh.png"
                    alt="Санта с пальцем у губ"
                    width={44}
                    height={44}
                    className="h-11 w-11 shrink-0 rounded-lg object-cover"
                  />
                  <span>Никому не рассказывай!</span>
                </p>
              </div>
              <div className="garland-strip garland-strip-flip" aria-hidden="true" />
            </section>
          ) : (
            <section className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center shadow-sm">
              <p className="text-lg font-semibold text-amber-800">
                Жеребьёвка ещё не проведена
              </p>
              <p className="mt-1 text-sm text-amber-700">
                Загляните позже — здесь появится имя того, кому вы дарите подарок.
              </p>
            </section>
          )}

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="mb-2 text-lg font-bold text-slate-800">Мои пожелания</h2>
            <p className="mb-3 text-base text-slate-600">
              Их увидит только тот, кто дарит тебе подарок.
            </p>
            <textarea
              className={`${inputCls} min-h-[96px] resize-y`}
              value={wishlist}
              onChange={(e) => setWishlist(e.target.value)}
              placeholder="Например: наушники, тёплый плед, книга…"
            />
            <div className="mt-3 flex items-center justify-between">
              <button onClick={saveWishlist} disabled={busy} className={btnPrimary}>
                Сохранить
              </button>
              {wishlistSaved && <span className="text-sm text-green-600">Сохранено ✓</span>}
            </div>
          </section>
        </>
      )}
    </main>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12 text-slate-700">
      {children}
    </main>
  );
}
