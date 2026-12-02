import { useEffect, useState } from 'react';
import waterLilies from '../../assets/guest-landing/water-lilies.jpg';
import styles from './WeddingCountdown.module.css';

export function WeddingCountdown({ eventDate }: { eventDate: string }) {
  const target = new Date(eventDate).getTime();
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    if (!Number.isFinite(target) || target <= Date.now()) return;
    const interval = window.setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= target) window.clearInterval(interval);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [target]);

  if (!Number.isFinite(target)) return null;

  const remaining = Math.max(0, Math.ceil((target - now) / 1000));
  const arrived = remaining === 0;
  const units = [
    { label: 'Dias', value: Math.floor(remaining / 86400) },
    { label: 'Horas', value: Math.floor(remaining / 3600) % 24 },
    { label: 'Minutos', value: Math.floor(remaining / 60) % 60 },
    { label: 'Segundos', value: remaining % 60 },
  ];

  return (
    <section className={styles.section} aria-labelledby="countdown-title">
      <img className={styles.painting} src={waterLilies} alt="Water Lilies, de Claude Monet, 1906" loading="lazy" />
      <div className={styles.card}>
        <p className={styles.intro}>O nosso grande dia</p>
        <h2 id="countdown-title">{arrived ? 'Chegou o nosso grande dia.' : 'Cada segundo, mais perto.'}</h2>
        <div role="timer" aria-live="off" aria-label="Tempo restante até a cerimônia">
          <dl className={styles.countdown}>
            {units.map((unit) => <div key={unit.label}>
              <dt>{unit.label}</dt><dd>{String(unit.value).padStart(2, '0')}</dd>
            </div>)}
          </dl>
        </div>
        <p className={styles.note}>{arrived
          ? 'Que seja o começo de muitas memórias felizes.'
          : 'Para celebrar com quem faz parte da nossa história.'}</p>
      </div>
    </section>
  );
}
