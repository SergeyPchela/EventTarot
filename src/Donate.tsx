import { useEffect, useState } from 'react';

const AMOUNTS = [100, 500, 1000];

// Кнопки видны только внутри Telegram и только когда сервер настроен.
export default function Donate({ lang }: { lang: 'ru' | 'en' }) {
  const tg = (window as any).Telegram?.WebApp;
  const inTelegram = Boolean(tg?.initData && tg.isVersionAtLeast('6.1'));
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<'' | 'paid' | 'failed'>('');
  const ru = lang === 'ru';

  useEffect(() => {
    if (!inTelegram) return;
    fetch('/api/donate')
      .then(r => r.json())
      .then(d => setEnabled(Boolean(d.enabled)))
      .catch(() => {});
  }, [inTelegram]);

  if (!inTelegram || !enabled) return null;

  const donate = async (amount: number) => {
    setBusy(true);
    setNote('');
    try {
      const r = await fetch('/api/donate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, lang }),
      });
      if (!r.ok) throw new Error(String(r.status));
      const { link } = await r.json();
      tg.openInvoice(link, (status: string) => {
        if (status === 'paid') setNote('paid');
        if (status === 'failed') setNote('failed');
      });
    } catch (e) {
      setNote('failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-6 text-center space-y-3">
      <p className="text-stone-300 text-sm">
        {ru ? 'Понравился расклад? Поблагодарите звёздами' : 'Enjoyed the reading? Say thanks with Stars'}
      </p>
      <div className="flex justify-center gap-3">
        {AMOUNTS.map(amount => (
          <button
            key={amount}
            type="button"
            disabled={busy}
            onClick={() => donate(amount)}
            className="glass px-5 py-3 rounded-2xl border-amber-500/30 text-amber-100 hover:bg-amber-900/30 transition-all disabled:opacity-50"
          >
            {amount} ⭐
          </button>
        ))}
      </div>
      {note === 'paid' && <p className="text-amber-200">{ru ? 'Спасибо! ✨' : 'Thank you! ✨'}</p>}
      {note === 'failed' && <p className="text-stone-400">{ru ? 'Оплата не прошла. Попробуйте позже.' : 'Payment failed. Please try later.'}</p>}
    </div>
  );
}
