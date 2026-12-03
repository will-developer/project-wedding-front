import { AdminSectionHeader } from '../../components/ui/AdminSectionHeader';
import { AdminSearch } from '../../components/ui/AdminSearch';
import { describeSearchResults, filterBySearch } from '../../lib/filterBySearch';
import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { formatBRL } from '../../lib/formatBRL';
import { useAdminEventList } from '../../lib/useAdminEventList';
import { isAxiosError } from 'axios';
import { Gift, Pencil, Plus } from 'lucide-react';
import { GiftForm } from './GiftForm';
import { getGiftCategories } from '../gift-categories/giftCategories.api';
import { createGift, getGifts, setGiftActive, updateGift } from './gifts.api';
import type { GiftResponse } from './gifts.types';
import { getGiftImageError } from './giftValidation';
import styles from './Gifts.module.css';

interface GiftsProps {
  eventId: string;
  onError: (message: string) => void;
  onAccessDenied: (status: 401 | 403) => void;
  onSavingChange: (pending: boolean) => void;
  categoriesLink: ReactNode;
}

type FormState = { mode: 'closed' } | { mode: 'create' } | { mode: 'edit'; gift: GiftResponse };

function GiftImage({ url }: { url: string | null }) {
  const [failed, setFailed] = useState(false);
  return <div className={styles.image}>{url && !failed && !getGiftImageError(url)
    ? <img src={url} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} />
    : <Gift size={28} strokeWidth={1.25} aria-hidden="true" />}</div>;
}

export function Gifts({ eventId, onError, onAccessDenied, onSavingChange, categoriesLink }: GiftsProps) {
  const { state, updateItems, retry } = useAdminEventList({
    eventId,
    load: getGifts,
    onError,
    onAccessDenied,
    errorMessage: 'Não foi possível carregar os presentes. Tente novamente.',
    forbiddenMessage: 'Não foi possível acessar os presentes. Confira as permissões e tente novamente.',
  });
  const [form, setForm] = useState<FormState>({ mode: 'closed' });
  const [saving, setSaving] = useState(false);
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const [activationAnnouncement, setActivationAnnouncement] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const pending = useRef(false);
  const createButton = useRef<HTMLButtonElement>(null);
  const formTrigger = useRef<HTMLButtonElement | null>(null);
  const items = state.status === 'loaded' ? state.items : [];
  const visibleGifts = filterBySearch(items, query, (gift) => `${gift.name} ${gift.category.name}`);
  const { state: categoriesState, retry: reloadCategories } = useAdminEventList({
    eventId,
    load: getGiftCategories,
    onError,
    onAccessDenied,
    enabled: form.mode !== 'closed',
    errorMessage: 'Não foi possível carregar as categorias do presente. Atualize a lista para tentar novamente.',
  });

  function openForm(next: FormState, trigger: HTMLButtonElement) {
    formTrigger.current = trigger;
    reloadCategories();
    onError('');
    setConfirmation(null);
    setForm(next);
  }

  function closeForm() {
    setForm({ mode: 'closed' });
    onError('');
    requestAnimationFrame(() => {
      const trigger = formTrigger.current;
      if (trigger?.isConnected) trigger.focus();
      else createButton.current?.focus();
    });
  }

  async function mutate(action: () => Promise<GiftResponse>, message: string, giftId?: string) {
    if (pending.current || state.status !== 'loaded') return;
    pending.current = true;
    setSaving(true);
    setUpdatingId(giftId ?? null);
    onSavingChange(true);
    onError('');
    try {
      const gift = await action();
      updateItems((items) => {
        const exists = items.some((item) => item.id === gift.id);
        const gifts = exists ? items.map((item) => item.id === gift.id ? gift : item) : [...items, gift];
        return giftId ? gifts : gifts.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
      });
      if (giftId) setActivationAnnouncement(message);
      else {
        setConfirmation(message);
        closeForm();
      }
    } catch (error: unknown) {
      if (giftId) setActivationAnnouncement('Não foi possível atualizar o status do presente.');
      const status = isAxiosError(error) ? error.response?.status : undefined;
      if (status === 401) onAccessDenied(401);
      else if (status === 400) onError(isAxiosError(error) && error.response?.data?.errors?.categoryId
        ? 'Selecione uma categoria válida para o presente. Se necessário, atualize a lista de categorias.'
        : 'Confira a categoria, o nome, o preço, a quantidade e o link da imagem do presente.');
      else if (status === 403) onError('Não foi possível validar a alteração. Recarregue a página e tente novamente.');
      else if (status === 404) onError('O evento, a categoria ou o presente não foi encontrado. Atualize as categorias e confira os dados.');
      else onError('Não foi possível confirmar o salvamento do presente. Recarregue a página e confira a lista antes de tentar novamente.');
    } finally {
      pending.current = false;
      setSaving(false);
      setUpdatingId(null);
      onSavingChange(false);
    }
  }

  return (
    <section id="presentes" className={styles.section} aria-labelledby="gifts-heading">
      <AdminSectionHeader id="gifts-heading" title="Lista de presentes"
        description="Cadastre os presentes que estarão disponíveis para seus convidados."
        action={state.status === 'loaded' && form.mode === 'closed' && <button ref={createButton} className={styles.primary} type="button" disabled={saving} onClick={(event) => openForm({ mode: 'create' }, event.currentTarget)}><Plus size={16} aria-hidden="true" />Cadastrar presente</button>} />
      {confirmation && <p role="status">{confirmation}</p>}
      <p className={styles.hidden} role="status">{activationAnnouncement}</p>
      {state.status === 'loading' && <p role="status">Carregando presentes…</p>}
      {state.status === 'error' && <div><p>A lista de presentes não está disponível agora.</p><button type="button" className={styles.secondary} onClick={retry}>Tentar novamente</button></div>}
      {form.mode === 'create' && <GiftForm key="create" pending={saving} categories={categoriesState.status === 'loaded' ? categoriesState.items : []} categoriesStatus={categoriesState.status} categoriesLink={categoriesLink} onReloadCategories={reloadCategories} onSubmit={(request) => void mutate(() => createGift(eventId, request), 'Presente cadastrado.')} onError={onError} onCancel={closeForm} />}
      {form.mode === 'edit' && <GiftForm key={form.gift.id} gift={form.gift} pending={saving} categories={categoriesState.status === 'loaded' ? categoriesState.items : []} categoriesStatus={categoriesState.status} categoriesLink={categoriesLink} onReloadCategories={reloadCategories} onSubmit={(request) => void mutate(() => updateGift(eventId, form.gift.id, request), 'Alterações salvas.')} onError={onError} onCancel={closeForm} />}
      {items.length > 0 && <AdminSearch label="Buscar presentes" placeholder="Nome do presente ou da categoria"
        value={query} onChange={setQuery} result={describeSearchResults(visibleGifts.length, items.length, 'presente', 'presentes')} />}
      {state.status === 'loaded' && !items.length && form.mode === 'closed' && <div className={styles.empty}><Gift size={28} strokeWidth={1.25} aria-hidden="true" /><h2>O primeiro presente</h2><p>Comece com um nome, um valor e a quantidade disponível.</p></div>}
      {items.length > 0 && !visibleGifts.length && <div className={styles.empty}><h2>Nenhum presente encontrado</h2><p>Busque pelo nome do presente ou pela categoria.</p></div>}
      {visibleGifts.length > 0 && <ul className={styles.list}>{visibleGifts.map((gift) => <li className={styles.gift} key={gift.id} aria-busy={updatingId === gift.id}>
        <GiftImage key={gift.imageUrl} url={gift.imageUrl} />
        <div className={styles.details}>
          <p className={styles.category}>{gift.category.name}</p>
          <h2>{gift.name}</h2>
          {gift.description && <p className={styles.description}>{gift.description}</p>}
          <div className={styles.inventory}>
            <strong className={styles.price}>{formatBRL(gift.price)}</strong>
            <span>{gift.availableQuantity} de {gift.totalQuantity} disponíveis</span>
            <span className={gift.active ? styles.active : styles.inactive}>{gift.active ? 'Ativo' : 'Inativo'}</span>
          </div>
        </div>
          <div className={styles.giftActions}>
            <button type="button" className={styles.secondary} disabled={saving || form.mode !== 'closed'} aria-label={`Editar presente ${gift.name}`} onClick={(event) => openForm({ mode: 'edit', gift }, event.currentTarget)}><Pencil size={15} aria-hidden="true" />Editar</button>
            <button type="button" className={`${styles.secondary} ${styles.toggleStatus}`} disabled={saving || form.mode !== 'closed'} aria-busy={updatingId === gift.id} aria-label={`${gift.active ? 'Desativar' : 'Ativar'} presente ${gift.name}`} onClick={() => { setActivationAnnouncement('Atualizando o status do presente.'); void mutate(() => setGiftActive(eventId, gift.id, !gift.active), `${gift.name}: ${gift.active ? 'desativado' : 'ativado'}.`, gift.id); }}>
              <span className={styles.buttonMeasure} aria-hidden="true">Atualizando…</span>
              <span className={styles.buttonLabel}>{updatingId === gift.id ? 'Atualizando…' : gift.active ? 'Desativar' : 'Ativar'}</span>
            </button>
          </div>
      </li>)}</ul>}
    </section>
  );
}
