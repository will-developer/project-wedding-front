import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { navigateGuestLink } from '../../app/guestNavigation';
import couplePhoto from '../../assets/guest-landing/hero-beach.png';
import coupleNames from '../../assets/guest-landing/couple-names.svg';
import monogram from '../../assets/guest-landing/monogram.svg';
import type { GuestEventResponse } from '../invitation/invitation.types';
import styles from './GuestLandingPage.module.css';
import { WeddingDaySection } from './WeddingDaySection';
import { WeddingCountdown } from './WeddingCountdown';
import { WeddingMenuSection } from './WeddingMenuSection';
import { WeddingFaq } from './WeddingFaq';
import { WeddingFooter } from '../../components/wedding/WeddingFooter';
import { WeddingInvitationEntry } from './WeddingInvitationEntry';

function MenuLabel({ children }: { children: string }) {
  return <span className={styles.menuLabel}>
    <span className={styles.menuWindow}>
      <span className={styles.menuWord}>{children}</span>
      <span className={styles.menuEcho} aria-hidden="true">{children}</span>
    </span>
  </span>;
}

export function GuestLandingPage({ event, hasResponded = false, children }: { event: GuestEventResponse | null; hasResponded?: boolean; children?: ReactNode }) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const pageRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!event) return;
    // The invited guest's sections mount after the browser's initial fragment lookup.
    const fragment = document.getElementById(window.location.hash.slice(1));
    if (fragment && pageRef.current?.contains(fragment)) {
      fragment.scrollIntoView({ behavior: 'instant' });
      return;
    }
    titleRef.current?.focus({ preventScroll: true });
  }, [event]);

  useEffect(() => {
    const page = pageRef.current;
    if (!event || !page || !('IntersectionObserver' in window)) return;
    const preference = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.target instanceof HTMLElement) {
          entry.target.dataset.homeMotion = 'entered';
          observer.unobserve(entry.target);
        }
      }
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });

    function observeArrivals() {
      observer.disconnect();
      page?.toggleAttribute('data-motion-enabled', preference.matches);
      if (preference.matches) {
        page?.querySelectorAll('[data-home-motion="observe"]').forEach((element) => observer.observe(element));
      }
    }
    observeArrivals();
    preference.addEventListener('change', observeArrivals);
    return () => {
      observer.disconnect();
      page.removeAttribute('data-motion-enabled');
      preference.removeEventListener('change', observeArrivals);
    };
  }, [event]);

  return (
    <main ref={pageRef} className={styles.page} aria-busy={!event && !children}>
      <section className={styles.hero} data-ready={Boolean(event)} id="inicio" aria-labelledby={event ? 'wedding-title' : undefined} aria-label={event ? undefined : 'Seu convite de casamento'}>
        <div className={styles.heroArt}>
          <img className={styles.heroImage} src={couplePhoto} alt="Casal caminhando de mãos dadas à beira-mar" fetchPriority="high" />
        </div>
        <header className={styles.header}>
          <a className={styles.monogram} href="#inicio" aria-label="Voltar ao início">
            <img src={monogram} alt="" width="90" height="110" />
          </a>
          {event && <nav className={styles.navigation} aria-label="Navegação principal">
            <div className={`${styles.navigationGroup} ${styles.navigationLeft}`}>
              <a href="#programacao"><MenuLabel>Cronograma</MenuLabel></a>
              <a href="#dia"><MenuLabel>O local</MenuLabel></a>
            </div>
            <div className={`${styles.navigationGroup} ${styles.navigationRight}`}>
              <a href="#menu"><MenuLabel>Menu</MenuLabel></a>
              <a className={styles.presenceLink} href={hasResponded ? '/convite' : '#presenca'} onClick={hasResponded ? navigateGuestLink : undefined}><MenuLabel>Presença</MenuLabel></a>
            </div>
          </nav>}
        </header>
        {event && <div className={styles.heroContent}>
          <h1 ref={titleRef} tabIndex={-1} id="wedding-title">
            <img className={styles.coupleNames} src={coupleNames} alt="Anna e William" width="700" height="113"
              onLoad={(e) => { e.currentTarget.dataset.loaded = 'true'; }} />
          </h1>
          <p>Nosso capítulo favorito começa aqui.</p>
        </div>}
        {!event && !children && <span className={styles.visuallyHidden} role="status">Restaurando seu convite…</span>}
        {children}
      </section>
      {event && <>
        <WeddingDaySection event={event} />
        <WeddingCountdown key={event.eventDate} eventDate={event.eventDate} />
        <WeddingMenuSection />
        <WeddingInvitationEntry hasResponded={hasResponded} />
        <WeddingFaq />
        <WeddingFooter />
      </>}
    </main>
  );
}
