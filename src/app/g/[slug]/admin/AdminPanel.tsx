"use client";

import { useCallback, useEffect, useState } from "react";
import { BrandLockup, SecretSeal } from "@/components/HolidayMarks";

type Member = {
  id: string;
  name: string;
  email: string | null;
  token: string;
  confirmed: boolean;
  hasWishlist: boolean;
};

type AdminData = {
  name: string;
  budget: string | null;
  deadline: string | null;
  status: string;
  round: number | null;
  members: Member[];
};

async function copyText(text: string): Promise<boolean> {
  // 1) Современный Clipboard API (требует https или localhost).
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // переходим к fallback
  }

  // 2) Fallback: скрытый textarea + execCommand (работает и при доступе по IP).
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "0";
    textarea.style.left = "0";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export default function AdminPanel({
  slug,
  initialKey,
}: {
  slug: string;
  initialKey: string;
}) {
  const [data, setData] = useState<AdminData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState("");

  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [pending, setPending] = useState<{ title: string; run: () => void | Promise<void> } | null>(null);

  const key = initialKey;

  const load = useCallback(async () => {
    if (!key) {
      setError("В ссылке нет ключа организатора.");
      setLoading(false);
      return;
    }
    const res = await fetch(`/api/groups/${slug}/admin?key=${encodeURIComponent(key)}`);
    const j = await res.json();
    if (!res.ok || !j.ok) {
      setError(j.error || "Не удалось загрузить группу");
      setLoading(false);
      return;
    }
    setData(j);
    setLoading(false);
  }, [slug, key]);

  useEffect(() => {
    load();
  }, [load]);

  function flash(msg: string) {
    setNotice(msg);
    setTimeout(() => setNotice(""), 4000);
  }

  async function addMember(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    setBusy("add");
    const res = await fetch(`/api/groups/${slug}/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, members: [{ name: newName.trim(), email: newEmail.trim() }] }),
    });
    const j = await res.json();
    setBusy("");
    if (!res.ok || !j.ok) {
      flash(j.error || "Не удалось добавить участника");
      return;
    }
    setNewName("");
    setNewEmail("");
    flash("Участник добавлен");
    load();
  }

  function confirmAction(title: string, run: () => void | Promise<void>) {
    setPending({ title, run });
  }

  async function doRemove(id: string) {
    setBusy(id);
    const res = await fetch(`/api/groups/${slug}/members/${id}?key=${encodeURIComponent(key)}`, {
      method: "DELETE",
    });
    const j = await res.json();
    setBusy("");
    if (!res.ok || !j.ok) {
      flash(j.error || "Не удалось удалить участника");
      return;
    }
    flash("Участник удален");
    load();
  }

  async function doDraw() {
    const drawn = data?.status === "drawn";
    setBusy("draw");
    const res = await fetch(`/api/groups/${slug}/draw`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key }),
    });
    const j = await res.json();
    setBusy("");
    if (!res.ok || !j.ok) {
      flash(j.error || "Не удалось провести жеребьевку");
      return;
    }
    flash(drawn ? "Повторная жеребьевка проведена" : "Жеребьевка проведена!");
    load();
  }

  async function sendInvites() {
    setBusy("invite");
    const res = await fetch(`/api/groups/${slug}/invite`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key }),
    });
    const j = await res.json();
    setBusy("");
    if (!res.ok || !j.ok) {
      flash(j.error || "Не удалось отправить приглашения");
      return;
    }
    flash(`Приглашения отправлены: ${j.sent ?? 0}`);
  }

  async function copyOrFallback(url: string, successMsg: string) {
    if (await copyText(url)) {
      flash(successMsg);
      return;
    }
    // Последний запасной вариант — окно для ручного копирования.
    try {
      window.prompt("Скопируйте ссылку вручную (Ctrl+C / Cmd+C):", url);
      flash("Скопируйте ссылку из появившегося окна");
    } catch {
      flash("Не удалось скопировать");
    }
  }

  async function copyAdminLink() {
    const url = `${window.location.origin}/g/${slug}/admin?key=${encodeURIComponent(key)}`;
    await copyOrFallback(url, "Ссылка организатора скопирована");
  }

  async function copyMemberLink(token: string) {
    const url = `${window.location.origin}/g/${slug}/p/${token}`;
    await copyOrFallback(url, "Ссылка участника скопирована");
  }

  async function copyGroupLink() {
    const url = `${window.location.origin}/g/${slug}`;
    await copyOrFallback(url, "Ссылка группы скопирована");
  }

  const inputCls = "input-control";
  const btnPrimary = "primary-button";
  const btnGhost = "secondary-button";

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
  const confirmedCount = d.members.filter((m) => m.confirmed).length;
  const unconfirmedWithEmail = d.members.filter((m) => !m.confirmed && m.email).length;
  const canDraw = d.members.length >= 3;

  return (
    <>
      <header className="app-masthead">
        <div className="app-masthead-inner">
          <BrandLockup compact />
          <span className="app-masthead-note">Кабинет организатора</span>
        </div>
      </header>

      <main className="app-shell">
      <header className="page-heading-card flex flex-wrap items-start justify-between gap-4">
        <div className="relative z-10">
          <p className="mb-1 text-xs font-extrabold uppercase tracking-[0.14em] text-red-600">Ваша группа</p>
          <h1 className="display-face text-3xl text-slate-900 sm:text-4xl">{d.name}</h1>
          <div className="mt-4 flex flex-wrap gap-2">
            {d.budget && <span className="meta-pill">Бюджет: {d.budget}</span>}
            {d.deadline && <span className="meta-pill">Обмен: {d.deadline}</span>}
            <span className="meta-pill">{d.members.length} участников · {confirmedCount} подтвердили</span>
          </div>
        </div>
        <span className={`relative z-10 status-pill ${d.status === "drawn" ? "status-pill-green" : "status-pill-gold"}`}>
          {d.status === "drawn" ? `Жеребьевка проведена · раунд ${d.round}` : "Сбор участников"}
        </span>
      </header>

      {notice && (
        <div className="notice-card">{notice}</div>
      )}

      <div className="organizer-key-card">
        <SecretSeal />
        <div>
          <p className="font-semibold">Сохраните эту страницу в закладки</p>
          <p className="mt-1 text-sm leading-5">
            Адрес этой страницы — ваш ключ организатора. Без него управлять группой не получится.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button onClick={copyAdminLink} className={btnGhost}>Скопировать ключ-ссылку</button>
            <button onClick={copyGroupLink} className={btnGhost}>Ссылка группы</button>
          </div>
        </div>
      </div>

      {/* Действия */}
      <div className="mb-4 flex flex-wrap gap-2">
        <button
          onClick={() =>
            confirmAction(
              d.status === "drawn"
                ? "Провести повторную жеребьевку? Текущие пары будут заменены."
                : "Провести жеребьевку?",
              doDraw,
            )
          }
          disabled={!canDraw || busy === "draw"}
          className={btnPrimary}
        >
          {d.status === "drawn" ? "Повторить жеребьевку" : "Провести жеребьевку"}
        </button>
        {unconfirmedWithEmail > 0 && (
          <button onClick={sendInvites} disabled={busy === "invite"} className={btnGhost}>
            Отправить приглашения ({unconfirmedWithEmail})
          </button>
        )}
      </div>
      {!canDraw && (
        <p className="mb-6 text-sm text-slate-500">
          Для жеребьевки нужно минимум 3 участника — сейчас {d.members.length}.
        </p>
      )}

      {/* Участники */}
      <section className="mb-8">
        <div className="mb-3 flex items-end justify-between gap-4">
          <h2 className="section-title !mb-0">Участники</h2>
          <span className="text-sm text-slate-500">{confirmedCount} из {d.members.length} подтвердили</span>
        </div>
        <ul className="member-list">
          {d.members.map((m) => (
            <li
              key={m.id}
              className="member-card"
            >
              <span className="member-avatar" aria-hidden="true">{m.name.trim().charAt(0).toUpperCase()}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-slate-900">
                  {m.name}
                </p>
                <p className="mt-0.5 truncate text-sm text-slate-500">
                  {m.email || "без email"}
                  {m.confirmed ? " · участие подтверждено" : " · ожидаем ответ"}
                  {m.hasWishlist && " · есть пожелания"}
                </p>
              </div>
              <div className="member-actions">
                <button onClick={() => copyMemberLink(m.token)} className={btnGhost}>Скопировать ссылку</button>
                <button
                  onClick={() => confirmAction(`Удалить участника «${m.name}»?`, () => doRemove(m.id))}
                  disabled={busy === m.id}
                  className="danger-button"
                >Удалить</button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Добавить участника */}
      <section className="paper-card add-member-card p-5 sm:p-6">
        <h2 className="section-title">Добавить участника</h2>
        <form onSubmit={addMember} className="flex flex-wrap items-end gap-3">
          <div className="min-w-[180px] flex-1">
            <label className="field-label">Имя</label>
            <input className={inputCls} value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Имя" required />
          </div>
          <div className="min-w-[180px] flex-1">
            <label className="field-label">Email <span className="field-hint">для приглашения</span></label>
            <input className={inputCls} type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="name@example.com" />
          </div>
          <button type="submit" disabled={busy === "add"} className={btnPrimary}>
            Добавить
          </button>
        </form>
        <p className="mt-3 text-xs text-slate-500">
          После добавления у участника появится личная ссылка — отправьте ее письмом или скопируйте сами.
        </p>
      </section>

      <p className="mx-auto mt-8 max-w-xl text-center text-xs leading-5 text-slate-500">
        Результаты жеребьевки видны только участникам по их личным ссылкам. Вы, как организатор, не видите, кто кому дарит.
      </p>

      {pending && (
        <div className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="paper-card w-full max-w-sm p-6">
            <p className="text-slate-800">{pending.title}</p>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setPending(null)} className={btnGhost}>
                Отмена
              </button>
              <button
                onClick={() => {
                  const p = pending;
                  setPending(null);
                  void p.run();
                }}
                className={btnPrimary}
              >
                Да, продолжить
              </button>
            </div>
          </div>
        </div>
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
