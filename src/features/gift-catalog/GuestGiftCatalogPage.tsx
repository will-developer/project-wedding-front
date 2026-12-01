import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { navigateGuestLink } from '../../app/guestNavigation';
import monogram from '../../assets/guest-landing/monogram.svg';
import { WeddingFooter } from '../invitation/WeddingFooter';
import styles from './GuestGiftCatalogPage.module.css';

export function GuestGiftCatalogPage({ isRestoring = false, children }: { isRestoring?: boolean; children?: ReactNode }) {
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!isRestoring) titleRef.current?.focus({ preventScroll: true });
  }, [isRestoring]);

  return (
    <div className={styles.page}>
      <a className={styles.skip} href="#inicio">Ir para o conteúdo</a>
      <header className={styles.header}>
        <a className={styles.back} href="/" onClick={navigateGuestLink}>
          <ArrowLeft size={18} aria-hidden="true" />
          <span>O casamento</span>
        </a>
        <a className={styles.monogram} href="/" onClick={navigateGuestLink} aria-label="Voltar ao site do casamento">
          <img src={monogram} alt="" width="104" height="104" />
        </a>
      </header>
      <main className={styles.content} id="inicio" aria-busy={isRestoring}>
        <div className={styles.corners} aria-hidden="true"><span /><span /><span /><span /></div>
        <section className={styles.introduction} aria-labelledby="gift-catalog-title">
          <p className={styles.eyebrow}>Mas antes...</p>
          <h1 id="gift-catalog-title" ref={titleRef} tabIndex={-1}>Poderia nos abençoar?</h1>
          <p className={styles.message}>Conheça os presentes para o nosso lar. Ao final da página, siga para confirmar seu convite.</p>
        </section>
        {isRestoring && <p className={styles.visuallyHidden} role="status">Restaurando seu convite…</p>}
        {children && <div className={styles.feedback}>{children}</div>}
      </main>
      <WeddingFooter />
    </div>
  );
}
