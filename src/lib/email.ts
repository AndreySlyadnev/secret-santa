type SendResult = { ok: boolean; error?: string };

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Отправляет письмо через Resend, если задан RESEND_API_KEY.
 * Без ключа — пишет письмо в консоль (локальный fallback), чтобы
 * приложение работало без почтового сервиса.
 */
export async function sendEmail(
  to: string,
  subject: string,
  html: string,
): Promise<SendResult> {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    console.log(`\n[email:fallback] to=${to} subject="${subject}"`);
    console.log(stripHtml(html));
    return { ok: true };
  }

  try {
    const { Resend } = await import("resend");
    const resend = new Resend(apiKey);
    const from = process.env.RESEND_FROM || "Тайный Санта <onboarding@resend.dev>";
    const { data, error } = await resend.emails.send({ from, to, subject, html });
    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true, error: data?.id ? undefined : "no id" };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}
