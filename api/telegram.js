// Вебхук бота: подтверждает оплату звёздами и отвечает на /start и /paysupport.
import { createHash } from 'node:crypto';

const WEBHOOK_URL = 'https://event-tarot.vercel.app/api/telegram';
const AMOUNTS = [100, 500, 1000];

export default async function handler(req, res) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return res.status(503).json({ error: 'not_configured' });
  const secret = createHash('sha256').update(`webhook:${token}`).digest('hex');

  const call = async (method, body) => {
    const r = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await r.json();
    if (!data.ok) console.error(method, data.description);
    return data;
  };

  // Открыть в браузере один раз: /api/telegram?setup=1
  if (req.method === 'GET') {
    if (req.query?.setup !== '1') return res.status(405).json({ error: 'method_not_allowed' });
    const data = await call('setWebhook', {
      url: WEBHOOK_URL,
      secret_token: secret,
      allowed_updates: ['message', 'pre_checkout_query'],
    });
    return res.status(data.ok ? 200 : 502).json({ ok: data.ok, description: data.description });
  }

  if (req.headers['x-telegram-bot-api-secret-token'] !== secret) {
    return res.status(401).json({ error: 'unauthorized' });
  }

  const { pre_checkout_query: query, message } = req.body || {};

  if (query) {
    const ok = query.currency === 'XTR' && AMOUNTS.includes(query.total_amount) &&
      query.invoice_payload === `donate_${query.total_amount}`;
    await call('answerPreCheckoutQuery', {
      pre_checkout_query_id: query.id,
      ok,
      ...(ok ? {} : { error_message: 'Не получилось проверить платёж. Попробуйте ещё раз.' }),
    });
  } else if (message) {
    const chat_id = message.chat.id;
    const text = message.text || '';
    let reply;
    if (message.successful_payment) {
      reply = `Спасибо за ${message.successful_payment.total_amount} ⭐! Пусть ваш праздник пройдёт волшебно 🎄`;
    } else if (/^\/(paysupport|support)/.test(text)) {
      reply = `По вопросам оплаты и возврата напишите: ${process.env.SUPPORT_CONTACT || 'владельцу бота'}`;
    } else if (/^\/(start|terms)/.test(text)) {
      reply = '🔮 Ивент Таро: нажмите кнопку «Сделать расклад» рядом с полем ввода. Расклад бесплатный и носит развлекательный характер, звёзды отправляются по желанию. Вопросы по оплате: /paysupport';
    }
    if (reply) await call('sendMessage', { chat_id, text: reply });
  }

  return res.status(200).json({ ok: true });
}
