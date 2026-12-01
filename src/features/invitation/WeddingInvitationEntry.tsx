import styles from './WeddingInvitationEntry.module.css';

export function WeddingInvitationEntry() {
  return (
    <section className={styles.section} id="presenca" aria-labelledby="invitation-heading">
      <div className={styles.frame}>
        <div className={styles.content}>
          <p className={styles.eyebrow}>Agora só falta você.</p>
          <h2 id="invitation-heading">Tem um lugar<br />esperando por você.</h2>
          <p className={styles.message}>Conheça os presentes para o nosso lar e, depois, confirme a presença de cada pessoa do seu convite.</p>
          <button className={styles.action} type="button" disabled title="Acesso ao convite em breve">Acessar meu convite</button>
        </div>
      </div>
    </section>
  );
}
