import { Fragment, useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import couplePhoto from '../../assets/guest-landing/couple.jpg';
import monogram from '../../assets/guest-landing/monogram.svg';
import type { GuestEventResponse } from './invitation.types';
import styles from './GuestLandingPage.module.css';

export function GuestLandingPage({ event, children }: { event: GuestEventResponse | null; children?: ReactNode }) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const eventDate = new Date(event?.eventDate ?? NaN);
  const dateLabel = Number.isNaN(eventDate.getTime()) ? null : new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric',
  }).format(eventDate).replaceAll('/', '.');

  useEffect(() => {
    if (event) titleRef.current?.focus({ preventScroll: true });
  }, [event]);

  return (
    <main className={styles.page} aria-busy={!event && !children}>
      <section className={styles.hero} id="inicio" aria-labelledby={event ? 'wedding-title' : undefined} aria-label={event ? undefined : 'Seu convite de casamento'}>
        <img className={styles.heroImage} src={couplePhoto} alt="Casal em um jardim, fotografia ilustrativa" fetchPriority="high" />
        <header className={styles.header}>
          <a className={styles.monogram} href="#inicio" aria-label="Voltar ao início">
            <img src={monogram} alt="" width="90" height="110" />
          </a>
        </header>
        {event && <div className={styles.heroContent}>
          <h1 ref={titleRef} tabIndex={-1} id="wedding-title">
            {event.title.split('&').map((part, index) => (
              <Fragment key={index}>
                {index > 0 && <span>&</span>}{part}
              </Fragment>
            ))}
          </h1>
          <p>Nosso capítulo favorito começa aqui.</p>
          {dateLabel && <time dateTime={event.eventDate}>{dateLabel}</time>}
        </div>}
        {!event && !children && <span className={styles.visuallyHidden} role="status">Restaurando seu convite…</span>}
        {children}
      </section>
    </main>
  );
}
