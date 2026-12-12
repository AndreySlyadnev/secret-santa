"use client";

import { useCallback, useEffect, useState } from "react";
import { toDative, toGenitive } from "@/lib/russian";
import { BrandLockup, GiftMark } from "@/components/HolidayMarks";
import RecipientRevealCard from "@/components/RecipientRevealCard";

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

  const inputCls = "input-control";
  const btnPrimary = "primary-button";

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
    <>
      <header className="app-masthead">
        <div className="app-masthead-inner">
          <BrandLockup compact />
          <span className="app-masthead-note">Личная страница участника</span>
        </div>
      </header>

      <main className="participant-shell">
      <header className="participant-header">
        <GiftMark compact />
        <h1 className="display-face text-2xl text-slate-900 sm:text-3xl">{d.groupName}</h1>
        {(d.budget || d.deadline) && (
          <p className="mt-2 text-sm text-slate-500">
            {d.budget && <>Бюджет: {d.budget}</>}
            {d.budget && d.deadline && " · "}
            {d.deadline && <>Обмен: {d.deadline}</>}
          </p>
        )}
      </header>

      {notice && (
        <div className="notice-card">{notice}</div>
      )}

      {!d.confirmed ? (
        <section className="paper-card p-5 sm:p-7">
          <p className="mb-2 text-xs font-extrabold uppercase tracking-[0.14em] text-red-600">Приглашение</p>
          <h2 className="display-face mb-3 text-2xl text-slate-900">Подтвердите участие</h2>
          <p className="mb-5 text-sm leading-6 text-slate-600">
            Это вы? Подтвердите имя — так вас увидят в жеребьевке.
          </p>
          <label className="field-label">Ваше имя</label>
          <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="Ваше имя" />
          <button onClick={confirm} disabled={busy || !name.trim()} className={`${btnPrimary} mt-4 w-full !min-h-[48px]`}>
            Подтвердить
          </button>
        </section>
      ) : (
        <>
          <p className="mb-5 text-center text-base text-slate-600 sm:text-lg">
            С возвращением, <span className="font-semibold text-slate-900">{d.name}</span>
          </p>

          {d.drawn && d.receiver ? (
            <RecipientRevealCard
              receiverName={toDative(d.receiver.name)}
              receiverGenitive={toGenitive(d.receiver.name)}
              wishlist={d.receiver.wishlist}
            />
          ) : (
            <section className="waiting-card mb-6">
              <p className="display-face text-xl text-amber-800">Жеребьевка еще не проведена</p>
              <p className="mt-2 text-sm text-amber-700">
                Загляните позже — здесь появится имя того, кому вы дарите подарок.
              </p>
            </section>
          )}

          <section className="paper-card p-5 sm:p-6">
            <h2 className="display-face mb-2 text-xl text-slate-900">Мои пожелания</h2>
            <p className="mb-4 text-base text-slate-600">
              Их увидит только тот, кто дарит тебе подарок.
            </p>
            <textarea
              className={`${inputCls} min-h-[110px] resize-y`}
              value={wishlist}
              onChange={(e) => setWishlist(e.target.value)}
              placeholder="Например: наушники, теплый плед, книга…"
            />
            <div className="mt-3 flex items-center justify-between">
              <button onClick={saveWishlist} disabled={busy} className={btnPrimary}>
                Сохранить
              </button>
              {wishlistSaved && <span className="text-sm font-semibold text-green-700">Сохранено</span>}
            </div>
          </section>
        </>
      )}
      </main>
    </>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12 text-slate-700">
      {children}
    </main>
  );
}
