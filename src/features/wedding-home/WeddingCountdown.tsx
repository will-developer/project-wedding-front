import { useEffect, useState } from 'react';
import waterLilies from '../../assets/guest-landing/water-lilies.jpg';
import styles from './WeddingCountdown.module.css';

const units = [
  { label: 'Dias', seconds: 86400, cycle: Infinity },
  { label: 'Horas', seconds: 3600, cycle: 24 },
  { label: 'Minutos', seconds: 60, cycle: 60 },
  { label: 'Segundos', seconds: 1, cycle: 60 },
];

function digits(seconds: number, unit: typeof units[number]) {
  return String(Math.floor(seconds / unit.seconds) % unit.cycle).padStart(2, '0');
}

function RollingNumber({ value, previous }: { value: string; previous: string }) {
  return <dd>
    <span className={styles.spokenValue}>{value}</span>
    <span aria-hidden="true" className={styles.digits}>
      {Array.from(value, (digit, index) => {
        const place = value.length - index;
        const old = previous.at(-place);
        return <span key={`${place}-${digit}`} className={styles.slot} data-from={old !== digit ? old : undefined}>
          <span>{digit}</span>
        </span>;
      })}
    </span>
  </dd>;
}

export function WeddingCountdown({ eventDate }: { eventDate: string }) {
  const target = new Date(eventDate).getTime();
  const [tick, setTick] = useState(() => {
    const current = Math.max(0, Math.ceil((target - Date.now()) / 1000));
    return { current, previous: current };
  });

  useEffect(() => {
    if (!Number.isFinite(target)) return;
    const interval = window.setInterval(() => {
      const current = Math.max(0, Math.ceil((target - Date.now()) / 1000));
      setTick((last) => last.current === current ? last : { previous: last.current, current });
      if (current === 0) window.clearInterval(interval);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [target]);

  if (!Number.isFinite(target)) return null;

  const arrived = tick.current === 0;

  return (
    <section className={styles.section} aria-labelledby="countdown-title">
      <img className={styles.painting} src={waterLilies} alt="Water Lilies, de Claude Monet, 1906" loading="lazy" />
      <div className={styles.card} data-home-motion="observe">
        <p className={styles.intro}>O nosso grande dia</p>
        <h2 id="countdown-title">{arrived ? 'Chegou o nosso grande dia.' : 'Cada segundo, mais perto.'}</h2>
        <div role="timer" aria-live="off" aria-label="Tempo restante até a cerimônia">
          <dl className={styles.countdown}>
            {units.map((unit) => <div key={unit.label}>
              <dt>{unit.label}</dt>
              <RollingNumber value={digits(tick.current, unit)} previous={digits(tick.previous, unit)} />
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
