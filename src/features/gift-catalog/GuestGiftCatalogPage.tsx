import { WeddingPageFrame } from '../../components/wedding/WeddingPageFrame';
import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { ArrowDown } from 'lucide-react';
import { navigateGuestLink } from '../../app/guestNavigation';
import { GuestGiftCatalog } from './GuestGiftCatalog';
import type { GuestResponse } from '../invitation/invitation.types';
import styles from './GuestGiftCatalogPage.module.css';

interface GuestGiftCatalogPageProps {
  isRestoring?: boolean;
  canLoadCatalog?: boolean;
  guests: GuestResponse[];
  onAccessDenied: (status: 401 | 403) => void;
  children?: ReactNode;
}

export function GuestGiftCatalogPage({ isRestoring = false, canLoadCatalog = false, guests, onAccessDenied, children }: GuestGiftCatalogPageProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!isRestoring) titleRef.current?.focus({ preventScroll: true });
  }, [isRestoring]);

  return (
    <WeddingPageFrame
      variant="catalog"
      backHref="/"
      backLabel="O casamento"
      skipHref="#inicio"
      skipLabel="Ir para o conteúdo"
      isRestoring={isRestoring}
      onNavigate={navigateGuestLink}
      endLink={canLoadCatalog && <a href="#continue-title">Meu convite <ArrowDown size={16} aria-hidden="true" /></a>}
      feedback={children}
      introduction={
        <section className={styles.introduction} data-ready={canLoadCatalog} aria-labelledby="gift-catalog-title">
          <p className={styles.eyebrow}>Mas antes...</p>
          <h1 id="gift-catalog-title" ref={titleRef} tabIndex={-1}>Poderia nos abençoar?</h1>
          <p className={styles.message}>Conheça os presentes para o nosso lar. Ao final da página, siga para confirmar seu convite.</p>
        </section>
      }
    >
      {canLoadCatalog && <GuestGiftCatalog guests={guests} onAccessDenied={onAccessDenied} />}
      {canLoadCatalog && <section className={styles.continueSection} aria-labelledby="continue-title">
        <p className={styles.continueEyebrow}>Tem um lugar esperando por você</p>
        <h2 id="continue-title">Vamos confirmar quem vem?</h2>
        <p>Responda por cada pessoa do seu convite.<br />Estamos contando os dias para receber vocês.</p>
        <a href="/convite" onClick={navigateGuestLink} className={styles.continueAction}>Continuar para meu convite</a>
      </section>}
    </WeddingPageFrame>
  );
}
