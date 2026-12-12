import { SecretSeal, SnowflakeMark } from "./HolidayMarks";

export default function RecipientRevealCard({
  receiverName,
  receiverGenitive,
  wishlist,
}: {
  receiverName: string;
  receiverGenitive: string;
  wishlist: string | null;
}) {
  return (
    <section className="recipient-card mb-6 overflow-hidden" aria-labelledby="recipient-name">
      <div className="recipient-pattern" aria-hidden="true">
        <SnowflakeMark size="lg" tone="cream" />
        <SnowflakeMark size="sm" tone="cream" />
        <SnowflakeMark size="md" tone="cream" />
      </div>
      <div className="recipient-card-inner">
        <p className="recipient-kicker">Твоя тайная миссия</p>
        <p className="recipient-label">Приготовь подарок</p>
        <h2 id="recipient-name" className="recipient-name">{receiverName}</h2>

        {wishlist ? (
          <div className="wishlist-note">
            <p className="wishlist-note-title">Пожелания {receiverGenitive}</p>
            <p>
              {wishlist}
              <span className="wishlist-note-after"> — или выбери что-то от себя</span>
            </p>
          </div>
        ) : (
          <div className="wishlist-note wishlist-note-empty">
            Пожеланий пока нет. Самое время придумать хороший сюрприз.
          </div>
        )}

        <div className="secret-reminder">
          <SecretSeal />
          <span><strong>Сохрани интригу.</strong> Не рассказывай, кому даришь.</span>
        </div>
      </div>
    </section>
  );
}
