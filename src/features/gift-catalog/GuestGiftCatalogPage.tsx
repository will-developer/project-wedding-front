import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { ArrowLeft, ArrowDown } from 'lucide-react';
import { navigateGuestLink } from '../../app/guestNavigation';
import monogram from '../../assets/guest-landing/monogram.svg';
import { WeddingFooter } from '../../components/wedding/WeddingFooter';
import { GuestGiftCatalog } from './GuestGiftCatalog';
import catalogStyles from './GuestGiftCatalog.module.css';
import styles from './GuestGiftCatalogPage.module.css';

interface GuestGiftCatalogPageProps {
  isRestoring?: boolean;
  canLoadCatalog?: boolean;
  onAccessDenied: (status: 401 | 403) => void;
  children?: ReactNode;
}

export function GuestGiftCatalogPage({ isRestoring = false, canLoadCatalog = false, onAccessDenied, children }: GuestGiftCatalogPageProps) {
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
        {canLoadCatalog && <a className={styles.invitationLink} href="#continue-title">Meu convite <ArrowDown size={16} aria-hidden="true" /></a>}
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
        {canLoadCatalog && <GuestGiftCatalog onAccessDenied={onAccessDenied} />}
        {canLoadCatalog && <section className={styles.continueSection} aria-labelledby="continue-title">
          <p className={styles.continueEyebrow}>Tem um lugar esperando por você</p>
          <h2 id="continue-title">Vamos confirmar quem vem?</h2>
          <p>Responda por cada pessoa do seu convite.<br />Estamos contando os dias para receber vocês.</p>
          <a href="/convite" onClick={navigateGuestLink} className={`${catalogStyles.action} ${styles.continueAction}`}>Continuar para meu convite</a>
        </section>}
      </main>
      <WeddingFooter />
    </div>
  );
}
