import type { MouseEventHandler, ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import monogram from '../../assets/guest-landing/monogram.svg';
import { WeddingFooter } from './WeddingFooter';
import styles from './WeddingPageFrame.module.css';

interface WeddingPageFrameProps {
  variant: 'catalog' | 'rsvp';
  backHref: '/' | '/presentes';
  backLabel: string;
  skipHref: string;
  skipLabel: string;
  isRestoring: boolean;
  onNavigate: MouseEventHandler<HTMLAnchorElement>;
  endLink: ReactNode;
  introduction: ReactNode;
  feedback?: ReactNode;
  children: ReactNode;
}

export function WeddingPageFrame({
  variant, backHref, backLabel, skipHref, skipLabel, isRestoring, onNavigate, endLink, introduction, feedback, children,
}: WeddingPageFrameProps) {
  return (
    <div className={`${styles.page} ${styles[variant]}`}>
      <a className={styles.skip} href={skipHref}>{skipLabel}</a>
      <header className={styles.header}>
        <a className={styles.back} href={backHref} onClick={onNavigate}>
          <ArrowLeft size={18} aria-hidden="true" />
          <span>{backLabel}</span>
        </a>
        <a className={styles.monogram} href="/" onClick={onNavigate} aria-label="Voltar ao site do casamento">
          <img src={monogram} alt="" width="104" height="104" />
        </a>
        {endLink && <div className={styles.endLink}>{endLink}</div>}
      </header>
      <main className={styles.content} id="inicio" aria-busy={isRestoring}>
        <div className={styles.corners} aria-hidden="true"><span /><span /><span /><span /></div>
        {introduction}
        {isRestoring && <p className={styles.visuallyHidden} role="status">Restaurando seu convite…</p>}
        {feedback && <div className={styles.feedback}>{feedback}</div>}
        {children}
      </main>
      <WeddingFooter />
    </div>
  );
}
