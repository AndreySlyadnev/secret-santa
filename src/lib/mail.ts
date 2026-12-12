const baseUrl = () =>
  (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");

export function participantUrl(slug: string, token: string): string {
  return `${baseUrl()}/g/${slug}/p/${token}`;
}

function wrap(body: string): string {
  return `<!doctype html><html lang="ru"><body style="margin:0;padding:0;background:#f8fafc;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
    <div style="max-width:520px;margin:0 auto;padding:32px 16px;">
      <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:32px;">
        ${body}
      </div>
      <p style="text-align:center;color:#94a3b8;font-size:12px;margin-top:16px;">🎅 Тайный Санта</p>
    </div>
  </body></html>`;
}

export function inviteEmail(groupName: string, url: string) {
  return {
    subject: `🎁 Вас пригласили в «${groupName}»`,
    html: wrap(`
      <h1 style="font-size:22px;margin:0 0 16px;">Вас пригласили в «${groupName}»</h1>
      <p style="line-height:1.6;color:#475569;">Перейдите по своей личной ссылке, подтвердите участие и напишите пожелания. После жеребьевки здесь появится имя того, кому вы дарите подарок.</p>
      <p style="text-align:center;margin:28px 0;">
        <a href="${url}" style="background:#dc2626;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:8px;font-weight:bold;display:inline-block;">Открыть мою ссылку</a>
      </p>
      <p style="font-size:12px;color:#94a3b8;word-break:break-all;">Если кнопка не работает, откройте: ${url}</p>
    `),
  };
}

export function drawnEmail(groupName: string, url: string) {
  return {
    subject: `🎁 Жеребьевка в «${groupName}» проведена`,
    html: wrap(`
      <h1 style="font-size:22px;margin:0 0 16px;">Жеребьевка проведена!</h1>
      <p style="line-height:1.6;color:#475569;">Откройте свою личную ссылку, чтобы узнать, кому вы дарите подарок. Никто из группы не узнает, кто дарит ему.</p>
      <p style="text-align:center;margin:28px 0;">
        <a href="${url}" style="background:#dc2626;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:8px;font-weight:bold;display:inline-block;">Узнать, кому я дарю</a>
      </p>
      <p style="font-size:12px;color:#94a3b8;word-break:break-all;">Если кнопка не работает, откройте: ${url}</p>
    `),
  };
}
