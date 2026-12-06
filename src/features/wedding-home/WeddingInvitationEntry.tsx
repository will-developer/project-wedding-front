import { navigateGuestLink } from '../../app/guestNavigation';
import styles from './WeddingInvitationEntry.module.css';

export function WeddingInvitationEntry({ hasResponded = false }: { hasResponded?: boolean }) {
  return (
    <section className={styles.section} id="presenca" aria-labelledby="invitation-heading">
      <div className={styles.frame} data-arrival="" data-home-motion="observe">
        <div className={styles.content}>
          <p className={styles.eyebrow}>Agora só falta você.</p>
          <h2 id="invitation-heading">Tem um lugar<br />esperando por você.</h2>
          <p className={styles.message}>{hasResponded ? 'Seu convite já está respondido. Confira as respostas de cada pessoa e, se precisar, faça uma alteração.' : 'Conheça os presentes para o nosso lar e, depois, confirme a presença de cada pessoa do seu convite.'}</p>
          <a className={styles.action} href={hasResponded ? '/convite' : '/presentes'} onClick={navigateGuestLink}>
            <span>{hasResponded ? 'Ver meu convite' : 'Acessar meu convite'}</span>
            <span className={styles.arrow} aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </section>
  );
}
