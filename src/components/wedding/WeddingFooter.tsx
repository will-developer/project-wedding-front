import styles from './WeddingFooter.module.css';

export function WeddingFooter() {
  return (
    <footer className={styles.footer}>
      <blockquote className={styles.quote} data-arrival="" data-home-motion="observe">
        <p>Acima de tudo, porém,<br className={styles.mobileBreak} /> revistam-se do amor,<br />que é o elo perfeito.</p>
        <cite><a href="https://www.bible.com/pt/bible/4360/COL.3.14.NVI" target="_blank" rel="noopener noreferrer">Colossenses 3:14</a></cite>
        <span>Nova Versão Internacional</span>
      </blockquote>
      <a className={styles.back} href="#inicio">Voltar ao início ↑</a>
    </footer>
  );
}
