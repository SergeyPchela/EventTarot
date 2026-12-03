// Серверная функция Vercel: ключ Gemini остаётся на сервере и не попадает в браузер.
import { GoogleGenAI } from '@google/genai';

export const config = { maxDuration: 60 };

const clean = (value, max) =>
  typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : '';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method_not_allowed' });

  const apiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'no_api_key' });

  const body = req.body || {};
  const lang = body.lang === 'en' ? 'en' : 'ru';
  const cards = Array.isArray(body.cards) ? body.cards : [];
  if (cards.length !== 4 || cards.some((c) => !c || !clean(c.name, 40))) {
    return res.status(400).json({ error: 'bad_request' });
  }

  const ru = lang === 'ru';
  const title = clean(body.title, 120) || (ru ? 'Таинственное событие' : 'A Mysterious Event');
  const date = clean(body.date, 60) || (ru ? 'время скрыто завесой будущего' : 'time hidden by the veil of the future');
  const location = clean(body.location, 120) || (ru ? 'место, где пересекаются судьбы' : 'a place where destinies cross');
  const positions = ru
    ? ['Атмосфера гостей', 'Шоу на сцене', 'Техника', 'Финансы']
    : ['Guest Atmosphere', 'Stage Show', 'Tech', 'Finance'];
  const list = cards
    .map((c, i) => `${i + 1}. ${positions[i]}: ${clean(c.name, 40)} ` +
      (c.reversed ? (ru ? '(ПЕРЕВЕРНУТАЯ)' : '(REVERSED)') : (ru ? '(ПРЯМАЯ)' : '(UPRIGHT)')))
    .join('\n');

  const prompt = ru
    ? `Ты - эксперт "Ивент Таро". Сделай магический расклад для мероприятия "${title}".
Дата: ${date}
Место: ${location}

Выпали следующие карты (обрати внимание на перевернутые значения):
${list}

Дай краткий, профессиональный и мистический прогноз по каждому пункту. Если детали события (название, дата или место) не указаны или скрыты, интерпретируй это как "Слепой расклад", фокусируясь на общих энергиях и потенциале. Если карта перевернута, интерпретируй её значение как препятствие или скрытую проблему. Используй эмодзи.`
    : `You are an "Event Tarot" expert. Provide a magical spread for the event "${title}".
Date: ${date}
Location: ${location}

The following cards were drawn (note reversed meanings):
${list}

Provide a brief, professional, and mystical forecast for each point. If the event details (title, date, or location) are not specified or hidden, interpret this as a "Blind Reading," focusing on general energies and potential. If a card is reversed, interpret it as an obstacle or hidden problem. Use emojis.`;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: prompt });
    return res.status(200).json({ text: response.text || '' });
  } catch (error) {
    console.error('Gemini API Error:', error);
    return res.status(502).json({ error: 'ai_failed' });
  }
}
