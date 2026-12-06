import styles from './WeddingFaq.module.css';

const questions = [
  { question: 'Como confirmo minha presença?', answer: 'Na seção Presença, toque em Acessar meu convite. Depois da lista de presentes, você poderá informar a presença de cada pessoa vinculada ao seu convite.' },
  { question: 'Como funciona a lista de presentes?', answer: 'A lista reúne presentes para o nosso lar, com opções de diferentes valores. Presentear é opcional: você também poderá seguir para confirmar sua presença sem escolher um presente.' },
];

export function WeddingFaq() {
  return (
    <section className={styles.section} id="duvidas" aria-labelledby="faq-heading">
      <div className={styles.corners} aria-hidden="true"><span /><span /><span /><span /></div>
      <div className={styles.content}>
        <header className={styles.heading} data-arrival="" data-home-motion="observe">
          <p>Um cuidado com você</p>
          <h2 id="faq-heading">Tudo esclarecido?</h2>
        </header>
        <div className={styles.questions}>
          {questions.map(({ question, answer }) => (
            <details key={question}>
              <summary>{question}<span aria-hidden="true" className={styles.toggle} /></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
