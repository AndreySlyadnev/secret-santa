"use client";

import { useState } from "react";
import Image from "next/image";
import { BrandLockup, Eyebrow, SecretSeal } from "@/components/HolidayMarks";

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
        body: JSON.stringify({ name, organizerName, organizerEmail, budget, deadline }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Не удалось создать группу");
        return;
      }
      window.location.assign(data.adminPath);
    } catch {
      setError("Сетевая ошибка. Попробуйте еще раз.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="home-page">
      <div className="home-grid">
        <section className="hero-panel">
          <BrandLockup />
          <div className="hero-copy">
            <Eyebrow>Новогодняя жеребьевка</Eyebrow>
            <h1 className="hero-title">Чей-то подарок станет <em>вашей тайной.</em></h1>
            <p className="hero-lede">
              Соберите друзей, коллег или семью. Мы распределим пары так, чтобы
              сюрприз остался сюрпризом до самого праздника.
            </p>
          </div>
          <div className="hero-footer">
            <ol className="hero-steps" aria-label="Как это работает">
              <li><span>1</span>Создайте группу</li>
              <li><span>2</span>Разошлите личные ссылки</li>
              <li><span>3</span>Проведите жеребьевку</li>
            </ol>
            <div className="hero-illustration">
              <Image
                src="/santa-tree.webp"
                alt="Санта с подарком рядом с новогодней елкой"
                width={800}
                height={875}
                priority
                sizes="(max-width: 600px) 46vw, (max-width: 919px) 38vw, 330px"
              />
            </div>
          </div>
        </section>

        <section className="create-panel" aria-labelledby="create-title">
          <div className="create-panel-header">
            <div>
              <h2 id="create-title" className="create-panel-title">Новая жеребьевка</h2>
              <p className="create-panel-subtitle">Пара деталей — и можно приглашать участников.</p>
            </div>
          </div>

          <form onSubmit={onSubmit} className="create-form">
            <div>
              <label className="field-label" htmlFor="group-name">Название группы</label>
              <input id="group-name" className="input-control" value={name} onChange={(e) => setName(e.target.value)} placeholder="Например: Рождество у бабушки" required />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="field-label" htmlFor="organizer-name">Ваше имя</label>
                <input id="organizer-name" className="input-control" value={organizerName} onChange={(e) => setOrganizerName(e.target.value)} placeholder="Аня" required />
              </div>
              <div>
                <label className="field-label" htmlFor="organizer-email">Ваш email</label>
                <input id="organizer-email" className="input-control" type="email" value={organizerEmail} onChange={(e) => setOrganizerEmail(e.target.value)} placeholder="anya@example.com" />
              </div>
            </div>
            <div className="form-rule" />
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="field-label" htmlFor="budget">Бюджет <span className="field-hint">необязательно</span></label>
                <input id="budget" className="input-control" value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="до 2 000 ₽" />
              </div>
              <div>
                <label className="field-label" htmlFor="deadline">Дата обмена <span className="field-hint">необязательно</span></label>
                <input id="deadline" className="input-control" value={deadline} onChange={(e) => setDeadline(e.target.value)} placeholder="28 декабря" />
              </div>
            </div>
            {error && <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}
            <button type="submit" disabled={loading} className="primary-button mt-1 w-full !min-h-[50px]">
              {loading ? "Создаем группу…" : "Создать группу"}
            </button>
            <div className="privacy-line">
              <SecretSeal />
              <span>Пары увидят только участники по личным ссылкам</span>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
