import { Heart, Moon, Music2, PartyPopper, UsersRound, Wine } from 'lucide-react';
import styles from './WeddingSchedule.module.css';

// Static program for the couple; independent of event data until a schedule endpoint exists.
const moments = [
  { time: '14:30', title: 'Sejam bem-vindos', description: 'Chegue com calma, encontre seu lugar e prepare o coração.', icon: UsersRound },
  { time: '15:30', title: 'Início da cerimônia', description: 'Nossa cerimônia ao ar livre, cercados de quem a gente ama.', icon: Heart },
  { time: '17:30', title: 'Recepção na festa', description: 'Seguimos para a área da festa: entradas, conversas e os primeiros brindes.', icon: Wine },
  { time: '18:30', title: 'Nossa primeira dança', description: 'Uma música, nós dois e vocês por perto.', icon: Music2 },
  { time: '19:00', title: 'Agora é com todo mundo', description: 'Música, jantar, jogos e muitas risadas. A festa é nossa!', icon: PartyPopper },
  { time: '21:30', title: 'Até o próximo abraço', description: 'Hora da despedida, levando um pedacinho desse dia com você.', icon: Moon },
];

export function WeddingSchedule() {
  return (
    <section className={styles.section} id="programacao" aria-labelledby="schedule-title">
      <div className={styles.content}>
        <header className={styles.heading} data-arrival="" data-home-motion="observe">
          <p>O cronograma</p>
          <h2 id="schedule-title">Assim será o nosso dia.</h2>
        </header>
        <ol className={styles.timeline}>
          {moments.map(({ time, title, description, icon: Icon }) => (
            <li key={title} data-home-motion="observe">
              <time dateTime={time}>{time.replace(':', 'h')}</time>
              <span className={styles.symbol} aria-hidden="true"><Icon strokeWidth={1.5} /></span>
              <div className={styles.copy}>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
