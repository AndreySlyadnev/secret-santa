"use client";

import { useState } from "react";
import Image from "next/image";

export default function HomePage() {
  const [name, setName] = useState("");
  const [organizerName, setOrganizerName] = useState("");
  const [organizerEmail, setOrganizerEmail] = useState("");
  const [budget, setBudget] = useState("");
  const [deadline, setDeadline] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          organizerName,
          organizerEmail,
          budget,
          deadline,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Не удалось создать группу");
        return;
      }
      window.location.assign(data.adminPath);
    } catch {
      setError("Сетевая ошибка. Попробуйте ещё раз.");
    } finally {
      setLoading(false);
    }
  }

  const inputCls =
    "w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-900 placeholder-slate-400 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-200";

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center px-4 py-12">
      <div className="mb-8 text-center">
        <Image
          src="/gift.png"
          alt="Подарок"
          width={64}
          height={64}
          className="mx-auto mb-4 h-16 w-16 object-contain mix-blend-multiply"
        />
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.22em] text-green-700">
          Тайный обмен подарками
        </p>
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
          Тайный <span className="text-red-600">Санта</span>
        </h1>
        <p className="mx-auto mt-3 max-w-md text-slate-600">
          Создайте группу, разошлите персональные ссылки — и каждый узнает, кому
          дарит подарок, а кто дарит ему, останется тайной.
        </p>
      </div>

      <form
        onSubmit={onSubmit}
        className="w-full space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Название группы
          </label>
          <input
            className={inputCls}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Например: Наши новогодние посиделки"
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Ваше имя
            </label>
            <input
              className={inputCls}
              value={organizerName}
              onChange={(e) => setOrganizerName(e.target.value)}
              placeholder="Аня"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Ваш email
            </label>
            <input
              className={inputCls}
              type="email"
              value={organizerEmail}
              onChange={(e) => setOrganizerEmail(e.target.value)}
              placeholder="anya@example.com"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Бюджет подарка <span className="text-slate-400">(необязательно)</span>
            </label>
            <input
              className={inputCls}
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="до 2000 ₽"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Дата обмена <span className="text-slate-400">(необязательно)</span>
            </label>
            <input
              className={inputCls}
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              placeholder="28 декабря"
            />
          </div>
        </div>

        {error && (
          <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-red-600 px-4 py-3 font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Создаём…" : "Создать группу"}
        </button>

        <p className="text-center text-xs text-slate-500">
          Вы автоматически станете участником группы и сможете добавить остальных.
        </p>
      </form>
    </main>
  );
}
