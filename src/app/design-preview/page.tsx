import type { Metadata } from "next";
import { BrandLockup, SecretSeal } from "@/components/HolidayMarks";
import RecipientRevealCard from "@/components/RecipientRevealCard";

export const metadata: Metadata = {
  title: "Карточки интерфейса — Тайный Санта",
  robots: { index: false, follow: false },
};

export default function DesignPreviewPage() {
  return (
    <>
      <header className="app-masthead">
        <div className="app-masthead-inner">
          <BrandLockup compact />
          <span className="app-masthead-note">Витрина основных карточек</span>
        </div>
      </header>

      <main className="showcase-page">
        <header className="showcase-heading">
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-red-600">Дизайн-система</p>
          <h1 className="display-face mt-2 text-4xl text-slate-900 sm:text-5xl">Основные карточки</h1>
          <p className="mx-auto mt-3 max-w-xl text-slate-600">
            Спокойная зимняя палитра, печатная типографика и собственная векторная графика без фотоколлажей.
          </p>
        </header>

        <div className="showcase-grid">
          <figure className="showcase-item showcase-item-wide">
            <figcaption>Результат жеребьевки</figcaption>
            <RecipientRevealCard
              receiverName="Александре"
              receiverGenitive="Александры"
              wishlist="Набор хорошего чая, шерстяные носки или книга о путешествиях"
            />
          </figure>

          <figure className="showcase-item">
            <figcaption>Создание группы</figcaption>
            <section className="paper-card showcase-form-card">
              <div className="create-panel-header !mb-5">
                <div>
                  <h2 className="display-face text-2xl text-slate-900">Новая жеребьевка</h2>
                  <p className="mt-1 text-sm text-slate-500">Пара деталей — и можно приглашать.</p>
                </div>
              </div>
              <div className="grid gap-4">
                <div>
                  <span className="field-label">Название группы</span>
                  <div className="input-control text-slate-700">Рождество у бабушки</div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <span className="field-label">Бюджет</span>
                    <div className="input-control text-slate-700">до 2 000 ₽</div>
                  </div>
                  <div>
                    <span className="field-label">Дата обмена</span>
                    <div className="input-control text-slate-700">28 декабря</div>
                  </div>
                </div>
                <button className="primary-button w-full" type="button">Создать группу</button>
              </div>
            </section>
          </figure>

          <figure className="showcase-item">
            <figcaption>Участник в кабинете</figcaption>
            <section className="paper-card p-4">
              <div className="member-card !border-r-0 !border-y-0 !border-l-4 !p-2 !shadow-none">
                <span className="member-avatar" aria-hidden="true">М</span>
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900">Мария Волкова</p>
                  <p className="mt-0.5 text-sm text-slate-500">участие подтверждено · есть пожелания</p>
                </div>
                <span className="status-pill status-pill-green">Готово</span>
              </div>
              <div className="mt-4 flex items-center gap-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                <SecretSeal />
                <span>Персональная ссылка открывает только данные этого участника.</span>
              </div>
            </section>
          </figure>
        </div>
      </main>
    </>
  );
}
