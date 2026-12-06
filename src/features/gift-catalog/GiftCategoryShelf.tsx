import { useEffect, useId, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { GuestGiftCard } from './GuestGiftCard';
import type { GiftCategoryGroup, GuestGiftResponse } from './guestGifts.types';
import styles from './GuestGiftCatalog.module.css';

interface ShelfProps {
  group: GiftCategoryGroup;
  onViewAll: () => void;
  onDetails: (gift: GuestGiftResponse) => void;
}

export function GiftCategoryShelf({ group, onViewAll, onDetails }: ShelfProps) {
  const titleId = useId();
  const track = useRef<HTMLUListElement>(null);
  const drag = useRef<{ x: number; scroll: number; pointerId: number } | null>(null);
  const dragged = useRef(false);
  const [position, setPosition] = useState({ previous: false, next: false });

  function measure() {
    const node = track.current;
    if (!node) return;
    const previous = node.scrollLeft > 1;
    const next = node.scrollLeft + node.clientWidth < node.scrollWidth - 1;
    setPosition((current) => current.previous === previous && current.next === next ? current : { previous, next });
  }

  useEffect(() => {
    const node = track.current;
    if (!node) return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [group.gifts.length]);

  function scroll(direction: number) {
    const node = track.current;
    if (node) node.scrollBy({ left: direction * node.clientWidth * .85, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }

  return <section className={styles.shelf} aria-labelledby={titleId}>
    <header className={styles.shelfHeader}><h2 id={titleId}>{group.category.name}</h2><div className={styles.shelfControls}>
      <button className={styles.viewAll} type="button" onClick={onViewAll} aria-label={`Ver todos os presentes de ${group.category.name}`}>Ver mais <ArrowUpRight size={14} aria-hidden="true" /></button>
      <div className={styles.arrows}>
        <button type="button" disabled={!position.previous} onClick={() => scroll(-1)} aria-label={`Presentes anteriores de ${group.category.name}`}><ArrowLeft size={18} aria-hidden="true" /></button>
        <button type="button" disabled={!position.next} onClick={() => scroll(1)} aria-label={`Próximos presentes de ${group.category.name}`}><ArrowRight size={18} aria-hidden="true" /></button>
      </div>
    </div></header>
    <ul ref={track} className={styles.shelfTrack} aria-label={`Presentes de ${group.category.name}`} tabIndex={0} onScroll={measure}
      onPointerDown={(event) => {
        if (event.pointerType !== 'mouse' || event.button !== 0) return;
        dragged.current = false;
        drag.current = { x: event.clientX, scroll: event.currentTarget.scrollLeft, pointerId: event.pointerId };
      }}
      onPointerMove={(event) => {
        const start = drag.current;
        if (!start || event.pointerId !== start.pointerId) return;
        const distance = event.clientX - start.x;
        if (Math.abs(distance) > 6) {
          dragged.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
        }
        if (dragged.current) event.currentTarget.scrollLeft = start.scroll - distance;
      }}
      onPointerUp={() => { drag.current = null; }}
      onPointerCancel={() => { drag.current = null; }}
      onPointerLeave={(event) => { if (!event.currentTarget.hasPointerCapture(event.pointerId)) drag.current = null; }}
      onLostPointerCapture={() => { drag.current = null; }}
      onClickCapture={(event) => { if (dragged.current) { event.preventDefault(); event.stopPropagation(); dragged.current = false; } }}>
      {group.gifts.map((gift) => <GuestGiftCard key={gift.id} gift={gift} onDetails={onDetails} />)}
    </ul>
  </section>;
}
