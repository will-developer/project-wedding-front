import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { isAxiosError } from 'axios';
import { getGuestGifts, getGuestPaymentReview } from './guestGifts.api';
import { groupCatalogGifts } from './catalogGroups';
import { GiftCategoryShelf } from './GiftCategoryShelf';
import { GuestGiftCard, ReceivedGiftCard } from './GuestGiftCard';
import { GiftDetailsDialog } from './GiftDetailsDialog';
import type { GuestResponse } from '../invitation/invitation.types';
import type { GuestGiftResponse } from './guestGifts.types';
import styles from './GuestGiftCatalog.module.css';

type CatalogState = { status: 'loading' } | { status: 'error' } | { status: 'loaded'; gifts: GuestGiftResponse[] };

export function GuestGiftCatalog({ guests, onAccessDenied }: { guests: GuestResponse[]; onAccessDenied: (status: 401 | 403) => void }) {
  const [state, setState] = useState<CatalogState>({ status: 'loading' });
  const [paymentUnderReview, setPaymentUnderReview] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [selectedGift, setSelectedGift] = useState<GuestGiftResponse | null>(null);
  const galleryTitle = useRef<HTMLHeadingElement>(null);
  const allCategories = useRef<HTMLButtonElement>(null);
  const previousCategory = useRef<string | null>(null);
  const indicator = useRef<HTMLElement>(null);
  const indicatorStart = useRef<DOMRect | null>(null);

  function selectCategory(id: string | null) {
    if (id === categoryId) return;
    indicatorStart.current = indicator.current?.getBoundingClientRect() ?? null;
    setCategoryId(id);
    const filters = allCategories.current?.closest('nav');
    if (filters && filters.getBoundingClientRect().bottom < 0) {
      filters.scrollIntoView({ block: 'start' });
    }
  }

  useLayoutEffect(() => {
    const line = indicator.current;
    const start = indicatorStart.current;
    indicatorStart.current = null;
    if (!line || !start || !window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
    const end = line.getBoundingClientRect();
    if (!end.width) return;
    const slide = line.animate([
      { transform: `translateX(${start.left - end.left}px) scaleX(${start.width / end.width})` },
      { transform: 'none' },
    ], { duration: 340, easing: 'cubic-bezier(.22,.75,.24,1)' });
    return () => slide.cancel();
  }, [categoryId]);

  useEffect(() => {
    const controller = new AbortController();
    void getGuestPaymentReview(controller.signal).then((underReview) => {
      if (!controller.signal.aborted) setPaymentUnderReview(underReview);
    }, () => {
      // The catalog remains available if the supplementary payment status cannot be loaded.
    });
    void getGuestGifts(controller.signal).then((gifts) => {
      if (!controller.signal.aborted) setState({ status: 'loaded', gifts });
    }, (error: unknown) => {
      if (controller.signal.aborted) return;
      const status = isAxiosError(error) ? error.response?.status : undefined;
      if (status === 401 || status === 403) { onAccessDenied(status); return; }
      setState({ status: 'error' });
    });
    function refreshAfterReturn(event: PageTransitionEvent) {
      if (event.persisted) setAttempt((value) => value + 1);
    }
    window.addEventListener('pageshow', refreshAfterReturn);
    return () => {
      controller.abort();
      window.removeEventListener('pageshow', refreshAfterReturn);
    };
  }, [attempt, onAccessDenied]);

  const groups = state.status === 'loaded' ? groupCatalogGifts(state.gifts) : [];
  const selectedGroup = groups.find((group) => group.category.id === categoryId);
  const visibleGroups = selectedGroup ? [selectedGroup] : groups;
  const visibleGifts = visibleGroups.flatMap((group) => group.gifts);
  const available = visibleGifts.filter((gift) => gift.availableQuantity > 0);
  const received = visibleGifts.filter((gift) => gift.received);
  const unavailable = visibleGifts.filter((gift) => gift.availableQuantity === 0 && !gift.received);

  useEffect(() => {
    if (categoryId) galleryTitle.current?.focus({ preventScroll: true });
    else if (previousCategory.current) allCategories.current?.focus({ preventScroll: true });
    previousCategory.current = categoryId;
  }, [categoryId]);

  return <section className={styles.catalog} id="catalogo" aria-label="Lista de presentes" aria-busy={state.status === 'loading'}>
    {paymentUnderReview && <p className={styles.state} role="status">
      Um pagamento do seu grupo está em análise para estorno. Se precisar de ajuda, fale com os noivos antes de pagar novamente.
    </p>}
    {state.status === 'loading' && <p className={styles.state} role="status">Carregando presentes…</p>}
    {state.status === 'error' && <div className={styles.state}><p role="alert">Não foi possível carregar os presentes agora.</p><button type="button" className={styles.action} onClick={() => { setState({ status: 'loading' }); setAttempt((value) => value + 1); }}>Tentar novamente</button></div>}
    {state.status === 'loaded' && <>
      {groups.length > 0 && <nav className={styles.categories} aria-label="Filtrar presentes por categoria">
        <button ref={allCategories} type="button" aria-pressed={!selectedGroup} onClick={() => selectCategory(null)}>
          Todos<span>{state.gifts.length}</span>{!selectedGroup && <i ref={indicator} className={styles.indicator} aria-hidden="true" />}
        </button>
        {groups.map((group) => <button type="button" key={group.category.id} aria-pressed={selectedGroup?.category.id === group.category.id} onClick={() => selectCategory(group.category.id)}>
          {group.category.name}<span>{group.gifts.length}</span>
          {selectedGroup?.category.id === group.category.id && <i ref={indicator} className={styles.indicator} aria-hidden="true" />}
        </button>)}
      </nav>}
      <p className={styles.count} role="status">{available.length} {available.length === 1 ? 'presente disponível' : 'presentes disponíveis'}{unavailable.length > 0 ? ` · ${unavailable.length} indisponíveis no momento` : ''}</p>
      <div key={selectedGroup ? `category-${selectedGroup.category.id}` : 'shelves'} className={`${styles.products} ${selectedGroup ? styles.categoryView : ''}`}>
      {selectedGroup ? <section aria-labelledby="gift-gallery-title"><header className={styles.galleryHeader}><h2 ref={galleryTitle} tabIndex={-1} id="gift-gallery-title">{selectedGroup.category.name}</h2><button type="button" className={styles.backCategories} onClick={() => selectCategory(null)}>Voltar às categorias</button></header>
        <ul className={styles.gallery}>{available.map((gift) => <GuestGiftCard key={gift.id} gift={gift} onDetails={setSelectedGift} />)}</ul>
      </section> : groups.map((group) => {
        const gifts = group.gifts.filter((gift) => gift.availableQuantity > 0);
        return gifts.length > 0 && <GiftCategoryShelf key={group.category.id} group={{ ...group, gifts }} onViewAll={() => selectCategory(group.category.id)} onDetails={setSelectedGift} />;
      })}
      </div>
      {available.length === 0 && <div className={styles.state}><h2>Não há presentes disponíveis no momento.</h2>{selectedGroup && <button type="button" className={styles.action} onClick={() => selectCategory(null)}>Ver todas as categorias</button>}</div>}
      {received.length > 0 && <details className={styles.unavailable} open><summary>
        <span className={styles.unavailableHeading}><span className={styles.unavailableLabel}>Carinhos que já chegaram</span><span className={styles.unavailableTitle}>Já fazem parte do nosso lar.</span></span>
        <span className={styles.unavailableCount}>{received.length} {received.length === 1 ? 'presente' : 'presentes'}</span><Plus className={styles.expand} size={16} aria-hidden="true" />
      </summary><ul className={`${styles.gallery} ${styles.receivedGallery}`}>{received.map((gift) => <ReceivedGiftCard key={gift.id} gift={gift} />)}</ul></details>}
      {unavailable.length > 0 && <details className={styles.unavailable}><summary>
        <span className={styles.unavailableHeading}><span className={styles.unavailableLabel}>Nossa lista de presentes</span><span className={styles.unavailableTitle}>Indisponíveis no momento.</span></span>
        <span className={styles.unavailableCount}>{unavailable.length} {unavailable.length === 1 ? 'presente' : 'presentes'}</span><Plus className={styles.expand} size={16} aria-hidden="true" />
      </summary><ul className={styles.gallery}>{unavailable.map((gift) => <GuestGiftCard key={gift.id} gift={gift} onDetails={setSelectedGift} />)}</ul></details>}
      {selectedGift && <GiftDetailsDialog key={selectedGift.id} gift={selectedGift} guests={guests}
        onAccessDenied={onAccessDenied} onClose={() => setSelectedGift(null)} />}
    </>}
  </section>;
}
