// Донаты звёздами Telegram: создаёт ссылку на счёт. Токен бота остаётся на сервере.
const AMOUNTS = [100, 500, 1000];

export default async function handler(req, res) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const enabled = Boolean(token && process.env.SUPPORT_CONTACT);

  if (req.method === 'GET') return res.status(200).json({ enabled });
  if (req.method !== 'POST') return res.status(405).json({ error: 'method_not_allowed' });
  if (!enabled) return res.status(503).json({ error: 'not_configured' });

  const amount = Number(req.body?.amount);
  if (!AMOUNTS.includes(amount)) return res.status(400).json({ error: 'bad_amount' });
  const ru = req.body?.lang !== 'en';
  const title = ru ? 'Спасибо за расклад' : 'Thanks for the reading';

  const r = await fetch(`https://api.telegram.org/bot${token}/createInvoiceLink`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title,
      description: ru ? 'Добровольная поддержка проекта «Ивент Таро»' : 'Voluntary support for Event Tarot',
      payload: `donate_${amount}`,
      currency: 'XTR',
      prices: [{ label: title, amount }],
    }),
  });
  const data = await r.json();
  if (!data.ok) {
    console.error('createInvoiceLink:', data.description);
    return res.status(502).json({ error: 'telegram_failed' });
  }
  return res.status(200).json({ link: data.result });
}
