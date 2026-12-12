"use client";

import { useCallback, useEffect, useState } from "react";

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
    flash("Участник удалён");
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
      flash(j.error || "Не удалось провести жеребьёвку");
      return;
    }
    flash(drawn ? "Повторная жеребьёвка проведена" : "Жеребьёвка проведена!");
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

  const inputCls =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder-slate-400 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-200";
  const btn =
    "rounded-lg px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60";
  const btnPrimary = `${btn} bg-red-600 text-white hover:bg-red-700`;
  const btnGhost = `${btn} border border-slate-300 bg-white text-slate-700 hover:bg-slate-50`;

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
    <main className="mx-auto max-w-3xl px-4 py-6 sm:py-10">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">{d.name}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {d.budget && <>Бюджет: {d.budget} · </>}
            {d.deadline && <>Обмен: {d.deadline} · </>}
            Участников: {d.members.length} ({confirmedCount} подтвердили)
          </p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-sm font-semibold ${
            d.status === "drawn"
              ? "bg-green-100 text-green-800"
              : "bg-amber-100 text-amber-800"
          }`}
        >
          {d.status === "drawn" ? `Жеребьёвка проведена · раунд ${d.round}` : "Сбор участников"}
        </span>
      </header>

      {notice && (
        <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-2 text-sm text-green-700">
          {notice}
        </div>
      )}

      <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        <p className="font-semibold">Сохраните эту страницу в закладки</p>
        <p className="mt-1">
          Ссылка в адресной строке — ваш доступ организатора. Без неё управлять группой будет нельзя.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={copyAdminLink} className={btnGhost}>Копировать ссылку организатора</button>
          <button onClick={copyGroupLink} className={btnGhost}>Ссылка группы</button>
        </div>
      </div>

      {/* Действия */}
      <div className="mb-6 flex flex-wrap gap-2">
        <button
          onClick={() =>
            confirmAction(
              d.status === "drawn"
                ? "Провести повторную жеребьёвку? Текущие пары будут заменены."
                : "Провести жеребьёвку?",
              doDraw,
            )
          }
          disabled={!canDraw || busy === "draw"}
          className={btnPrimary}
        >
          {d.status === "drawn" ? "Повторить жеребьёвку" : "Провести жеребьёвку"}
        </button>
        {unconfirmedWithEmail > 0 && (
          <button onClick={sendInvites} disabled={busy === "invite"} className={btnGhost}>
            Отправить приглашения ({unconfirmedWithEmail})
          </button>
        )}
      </div>
      {!canDraw && (
        <p className="mb-6 text-sm text-slate-500">
          Для жеребьёвки нужно минимум 3 участника — сейчас {d.members.length}.
        </p>
      )}

      {/* Участники */}
      <section className="mb-8">
        <h2 className="mb-3 text-lg font-bold text-green-800">Участники</h2>
        <ul className="space-y-2">
          {d.members.map((m) => (
            <li
              key={m.id}
              className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-slate-900">
                  {m.name}
                </p>
                <p className="truncate text-sm text-slate-500">
                  {m.email || "без email"}
                  {m.confirmed ? " · подтвердил(а)" : " · приглашён(а)"}
                  {m.hasWishlist && " · пожелания"}
                </p>
              </div>
              <button onClick={() => copyMemberLink(m.token)} className={btnGhost}>
                Ссылка
              </button>
              <button
                onClick={() => confirmAction(`Удалить участника «${m.name}»?`, () => doRemove(m.id))}
                disabled={busy === m.id}
                className={`${btnGhost} text-red-600 hover:bg-red-50`}
              >
                Удалить
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* Добавить участника */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="mb-3 text-lg font-bold text-green-800">Добавить участника</h2>
        <form onSubmit={addMember} className="flex flex-wrap items-end gap-3">
          <div className="min-w-[180px] flex-1">
            <label className="mb-1 block text-sm text-slate-600">Имя</label>
            <input className={inputCls} value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Имя" required />
          </div>
          <div className="min-w-[180px] flex-1">
            <label className="mb-1 block text-sm text-slate-600">Email (для приглашения)</label>
            <input className={inputCls} type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="name@example.com" />
          </div>
          <button type="submit" disabled={busy === "add"} className={btnPrimary}>
            Добавить
          </button>
        </form>
        <p className="mt-3 text-xs text-slate-500">
          После добавления у участника появится личная ссылка — отправьте её письмом или скопируйте сами.
        </p>
      </section>

      <p className="mt-8 text-center text-xs text-slate-400">
        Результаты жеребьёвки видны только участникам по их личным ссылкам. Вы, как организатор, не видите, кто кому дарит.
      </p>

      {pending && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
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
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12 text-slate-700">
      {children}
    </main>
  );
}
