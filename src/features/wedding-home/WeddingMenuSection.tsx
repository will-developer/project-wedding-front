import { Beef, CookingPot, Salad, Soup, Wheat, Wine } from 'lucide-react';
import styles from './WeddingMenuSection.module.css';

// The API does not expose the wedding menu yet. Keep the couple's menu local.
const courses = [
  { title: 'Entradas', icon: Soup, dishes: ['Canudos com antepasto de pupunha', 'Misto de salgados', 'Dadinho de tapioca com geleia'] },
  { title: 'Saladas', icon: Salad, dishes: ['Salada tropical', 'Legumes salteados na manteiga'] },
  { title: 'Guarnições', icon: Wheat, dishes: ['Arroz branco', 'Arroz com amêndoas', 'Purê de batata'] },
  { title: 'Massas', icon: CookingPot, dishes: ['Lasanha à bolonhesa'] },
  { title: 'Prato principal', icon: Beef, dishes: ['Carne assada ao molho madeira', 'Fricassê de frango', 'Costelinha suína ao molho barbecue'] },
  { title: 'Bebidas', icon: Wine, dishes: ['Suco natural', 'Refrigerante', 'Água'] },
];

export function WeddingMenuSection() {
  return (
    <section className={styles.section} id="menu" aria-labelledby="menu-heading">
      <div className={styles.corners} aria-hidden="true"><span /><span /><span /><span /></div>
      <header className={styles.introduction} data-arrival="" data-home-motion="observe">
        <p className={styles.eyebrow}>À mesa, com amor</p>
        <h2 id="menu-heading">Uma mesa posta<br />para celebrar.</h2>
        <p className={styles.description}>O cardápio do nosso dia,<br />escolhido para receber você.</p>
      </header>
      <div className={styles.paper}>
        <div className={styles.border}>
          <p className={styles.menuTitle} data-home-motion="observe" aria-hidden="true">Menu</p>
          <div className={styles.grid}>
            {courses.map(({ title, icon: Icon, dishes }) => (
              <div className={styles.course} key={title} data-arrival="" data-home-motion="observe">
                <Icon className={styles.icon} aria-hidden="true" strokeWidth={1.25} />
                <h3>{title}</h3>
                <ul>{dishes.map((dish) => <li key={dish}>{dish}</li>)}</ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
