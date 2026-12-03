import { TarotCard } from './cards';

// Готовое толкование: показывается, когда ИИ недоступен (лимит, перегрузка, тайм-аут).
type Lang = 'ru' | 'en';
type Item = { card: TarotCard; isReversed: boolean } | null;
const ORDER = ['guests', 'show', 'tech', 'finance'] as const;

const TEXT = {
  ru: {
    note: '✨ *ИИ-оракул сейчас отдыхает, поэтому это толкование по значениям карт.*',
    head: (t: string) => (t ? `Карты разложены для события «${t}».` : 'Карты разложены для вашего события.'),
    titles: ['🥂 Атмосфера гостей', '🎤 Шоу на сцене', '🎛️ Техника', '💰 Финансы'],
    up: 'прямая', rev: 'перевёрнутая', key: 'Ключ карты', total: 'Итог',
    guests: {
      up: [
        'Гости придут с настроением праздника. Дайте им повод познакомиться в первые полчаса, и танцпол оживёт сам.',
        'Зал будет тёплым и отзывчивым. Смело планируйте интерактив: желающие найдутся.',
        'Вечер запомнят по разговорам и улыбкам. Оставьте в программе паузу для живого общения.',
        'Энергия гостей на вашей стороне. Тост от первого лица прозвучит особенно удачно.',
        'Люди готовы удивляться. Маленький сюрприз на входе задаст тон всей ночи.',
      ],
      rev: [
        'Гости могут прийти уставшими после годовых отчётов. Начните мягко: еда, музыка, и только потом конкурсы.',
        'Возможны «острова» по отделам. Перемешайте рассадку или придумайте общую задачу.',
        'Кто-то будет поглядывать на часы. Держите блоки короткими и объявляйте, что впереди.',
        'Зал раскачивается не сразу. Ведущему стоит найти двух-трёх союзников среди гостей.',
        'Ожидания у всех разные. Сделайте тихий уголок, чтобы праздник был и для тех, кто не танцует.',
      ],
    },
    show: {
      up: [
        'Сцена в ударе. Ставьте самый яркий номер ближе к середине вечера: зал будет готов.',
        'Программа сложится в цельную историю. Одна новогодняя линия свяжет все номера.',
        'Артисты и гости поймают одну волну. Дайте место для выхода на бис.',
        'Хороший знак для премьеры: новый формат или номер примут с интересом.',
        'Ведущий и диджей сработаются. Согласуйте сигналы заранее, и переходы будут незаметными.',
      ],
      rev: [
        'Программе грозит перегруз. Уберите один номер, и остальные заиграют.',
        'Тайминг может поплыть. Назначьте человека, который следит только за ним.',
        'Артист может задержаться. Держите запасной интерактив на десять минут.',
        'Юмор поймут не все. Проверьте шутки на коллеге, который не в теме.',
        'Кульминация рискует потеряться. Решите заранее, что именно гости унесут в памяти.',
      ],
    },
    tech: {
      up: [
        'Техника настроена благосклонно. Саундчек пройдёт спокойно, если не переносить его на последний час.',
        'Свет и звук поддержат шоу. Сохраните копию треков на отдельной флешке, и карты будут довольны.',
        'Команда площадки окажется надёжной. Поблагодарите техников заранее: это работает.',
        'Всё включится вовремя. Один короткий прогон закрепит удачу.',
        'Подрядчики держат слово. Список контактов под рукой пригодится лишь для порядка.',
      ],
      rev: [
        'Микрофон с характером. Нужны запасной микрофон и свежие батарейки.',
        'Проверьте кабели, переходники и форматы видео на площадке, а не в офисе.',
        'Возможен сюрприз с электричеством. Уточните мощность и распределите нагрузку.',
        'Презентация может открыться не так, как задумано. Держите версию в PDF.',
        'Не верьте фразе «всё уже проверено». Пройдите райдер по пунктам ещё раз.',
      ],
    },
    finance: {
      up: [
        'Бюджет выдержит праздник. Деньги, вложенные во впечатления, окупятся настроением команды.',
        'Расчёты сходятся. Хороший момент зафиксировать условия с подрядчиками письменно.',
        'Есть шанс на выгодное предложение. Спросите о пакете услуг вместо отдельных позиций.',
        'Вечер оставит приятное послевкусие у тех, кто платит. Соберите фото и отзывы для отчёта.',
        'Перспективы светлые: этот праздник может привести к следующему проекту.',
      ],
      rev: [
        'Мелкие расходы собираются в крупные. Заложите резерв около десяти процентов.',
        'Перечитайте смету: доставка, переработки и монтаж любят прятаться.',
        'Оплата может задержаться. Согласуйте сроки и предоплату заранее.',
        'Соблазн «добавить ещё чуть-чуть» велик. Сначала решите, от чего откажетесь взамен.',
        'Не экономьте на том, что гости увидят и услышат первыми.',
      ],
    },
    summary: [
      'Звёзды щедры: праздник обещает быть лёгким и ярким. Не забудьте сами получить удовольствие. 🎄',
      'Вечер получится, если уделить внимание слабым местам заранее. Карты на вашей стороне. ✨',
      'Карты просят запасной план. Подготовьте его сейчас, и сюрпризы останутся только приятными. 🎁',
    ],
  },
  en: {
    note: '✨ *The AI oracle is resting, so this reading is based on the card meanings.*',
    head: (t: string) => (t ? `The cards are laid for “${t}”.` : 'The cards are laid for your event.'),
    titles: ['🥂 Guest Atmosphere', '🎤 Stage Show', '🎛️ Tech', '💰 Finance'],
    up: 'upright', rev: 'reversed', key: 'Card key', total: 'Summary',
    guests: {
      up: [
        'Guests arrive in a festive mood. Give them a reason to meet early and the dance floor takes care of itself.',
        'The room will be warm and responsive. Plan something interactive: volunteers will appear.',
        'People will remember the conversations. Leave a pause in the programme for them.',
      ],
      rev: [
        'Guests may arrive tired from year-end deadlines. Start gently: food and music first, games later.',
        'Teams may stick to their own corners. Mix the seating or give everyone a shared task.',
        'The room warms up slowly. Find a few allies in the crowd early on.',
      ],
    },
    show: {
      up: [
        'The stage is on fire. Place your brightest act mid-evening, when the room is ready.',
        'The programme comes together as one story. A single holiday thread will tie it up.',
        'A good sign for a premiere: a new format will be welcomed.',
      ],
      rev: [
        'The programme risks overload. Cut one act and the rest will shine.',
        'Timing may drift. Give one person the job of watching only the clock.',
        'An artist may run late. Keep a ten-minute filler ready.',
      ],
    },
    tech: {
      up: [
        'Tech is on your side. Soundcheck stays calm if you do not leave it to the last hour.',
        'Light and sound support the show. Keep a spare copy of the tracks anyway.',
        'The venue team will be reliable. Thank them in advance: it works.',
      ],
      rev: [
        'The microphone has a temper. Bring a spare and fresh batteries.',
        'Test cables, adapters and video formats at the venue, not at the office.',
        'Do not trust “it is all checked”. Walk through the rider once more.',
      ],
    },
    finance: {
      up: [
        'The budget holds. Money spent on experiences returns as team spirit.',
        'The numbers add up. A good moment to put vendor terms in writing.',
        'Bright prospects: this party may lead to the next project.',
      ],
      rev: [
        'Small costs add up. Keep a reserve of about ten percent.',
        'Re-read the estimate: delivery, overtime and set-up like to hide.',
        'Payment may be delayed. Agree dates and deposits early.',
      ],
    },
    summary: [
      'The stars are generous: a light and bright celebration. Remember to enjoy it yourself. 🎄',
      'It will work out if you look after the weak spots early. The cards are with you. ✨',
      'The cards ask for a plan B. Prepare it now and only nice surprises remain. 🎁',
    ],
  },
};

const pick = (list: string[]) => list[Math.floor(Math.random() * list.length)];

export function buildOfflineReading(lang: Lang, title: string, spread: Record<string, Item>): string {
  const t = TEXT[lang];
  const safeTitle = title.replace(/[*_`#\[\]<>]/g, '').trim().slice(0, 80);
  let reversed = 0;
  const blocks = ORDER.map((id, i) => {
    const { card, isReversed } = spread[id]!;
    if (isReversed) reversed++;
    const name = lang === 'ru' ? card.nameRu : card.name;
    const meaning = lang === 'ru'
      ? (isReversed ? card.reversedMeaningRu : card.meaningRu)
      : (isReversed ? card.reversedMeaning : card.meaning);
    return `### ${t.titles[i]}: ${name} (${isReversed ? t.rev : t.up})\n\n**${t.key}:** ${meaning}\n\n${pick(t[id][isReversed ? 'rev' : 'up'])}`;
  });
  const total = t.summary[reversed === 0 ? 0 : reversed <= 2 ? 1 : 2];
  return [t.note, t.head(safeTitle), ...blocks, `**${t.total}:** ${total}`].join('\n\n');
}
