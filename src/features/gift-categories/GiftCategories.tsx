import { AdminSectionHeader } from '../../components/ui/AdminSectionHeader';
import { AdminSearch } from '../../components/ui/AdminSearch';
import { describeSearchResults, filterBySearch } from '../../lib/filterBySearch';
import { useRef, useState } from 'react';
import { useAdminEventList } from '../../lib/useAdminEventList';
import { isAxiosError } from 'axios';
import { Pencil, Plus, Tags } from 'lucide-react';
import { GiftCategoryForm } from './GiftCategoryForm';
import { createGiftCategory, deleteGiftCategory, getGiftCategories, getGiftCategoryDeletionPreview, updateGiftCategory } from './giftCategories.api';
import type { GiftCategoryRequest, GiftCategoryResponse } from './giftCategories.types';
import styles from './GiftCategories.module.css';

interface GiftCategoriesProps {
  eventId: string;
  onError: (message: string) => void;
  onAccessDenied: (status: 401 | 403) => void;
  onSavingChange: (pending: boolean) => void;
}

type FormState = { mode: 'closed' } | { mode: 'create' } | { mode: 'edit'; category: GiftCategoryResponse };

function sortCategories(categories: GiftCategoryResponse[]) {
  return [...categories].sort((a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name, 'pt-BR') || a.id.localeCompare(b.id));
}

export function GiftCategories({ eventId, onError, onAccessDenied, onSavingChange }: GiftCategoriesProps) {
  const { state, updateItems, retry } = useAdminEventList({
    eventId,
    load: getGiftCategories,
    onError,
    onAccessDenied,
    errorMessage: 'Não foi possível carregar as categorias. Tente novamente.',
    forbiddenMessage: 'Não foi possível acessar as categorias. Confira as permissões e tente novamente.',
  });
  const [form, setForm] = useState<FormState>({ mode: 'closed' });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [checkingDeletion, setCheckingDeletion] = useState(false);
  const [giftCount, setGiftCount] = useState<number | null>(null);
  const [confirmation, setConfirmation] = useState('');
  const [query, setQuery] = useState('');
  const pending = useRef(false);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const items = state.status === 'loaded' ? state.items : [];
  const visibleCategories = filterBySearch(items, query, (category) => category.name);

  function closeForm() {
    setGiftCount(null);
    setForm({ mode: 'closed' });
    onError('');
    // The create button is temporarily replaced by the form.
    requestAnimationFrame(() => trigger.current?.isConnected ? trigger.current.focus() : document.getElementById('create-category')?.focus());
  }

  async function save(request: GiftCategoryRequest) {
    if (pending.current || state.status !== 'loaded' || form.mode === 'closed') return;
    pending.current = true;
    setSaving(true);
    onSavingChange(true);
    onError('');
    try {
      const category = form.mode === 'edit'
        ? await updateGiftCategory(eventId, form.category.id, request)
        : await createGiftCategory(eventId, request);
      updateItems((items) => sortCategories([...items.filter((item) => item.id !== category.id), category]));
      setConfirmation(form.mode === 'edit' ? 'Alterações salvas.' : 'Categoria cadastrada.');
      closeForm();
    } catch (error: unknown) {
      const status = isAxiosError(error) ? error.response?.status : undefined;
      if (status === 401) onAccessDenied(401);
      else if (status === 403) onError('Não foi possível validar o salvamento. Recarregue a página e tente novamente.');
      else if (status === 400) onError('Confira o nome e a ordem de exibição da categoria.');
      else if (status === 404) onError('O evento ou a categoria não foi encontrado. Recarregue a página para conferir.');
      else if (status === 409) onError('Já existe uma categoria com esse nome neste evento.');
      else onError('Não foi possível confirmar o salvamento da categoria. Recarregue a página e confira a lista antes de tentar novamente.');
    } finally {
      pending.current = false;
      setSaving(false);
      onSavingChange(false);
    }
  }

  async function prepareDelete() {
    if (pending.current || form.mode !== 'edit') return;
    pending.current = true;
    setSaving(true);
    setCheckingDeletion(true);
    onSavingChange(true);
    onError('');
    try {
      const preview = await getGiftCategoryDeletionPreview(eventId, form.category.id);
      setGiftCount(preview.giftCount);
    } catch (error: unknown) {
      const status = isAxiosError(error) ? error.response?.status : undefined;
      if (status === 401) onAccessDenied(401);
      else if (status === 403) onError('A API recusou a consulta. Confira sua sessão e se o backend está atualizado.');
      else if (status === 404) onError('A categoria não foi encontrada. Recarregue a página para conferir.');
      else onError('Não foi possível verificar os presentes. Tente novamente antes de excluir.');
    } finally {
      pending.current = false;
      setSaving(false);
      setCheckingDeletion(false);
      onSavingChange(false);
    }
  }

  async function remove() {
    if (pending.current || state.status !== 'loaded' || form.mode !== 'edit' || giftCount === null) return;
    const categoryId = form.category.id;
    pending.current = true;
    setSaving(true);
    setDeleting(true);
    onSavingChange(true);
    onError('');
    try {
      await deleteGiftCategory(eventId, categoryId, giftCount);
      updateItems((items) => items.filter((item) => item.id !== categoryId));
      setConfirmation(giftCount > 0 ? 'Categoria e presentes excluídos.' : 'Categoria excluída.');
      closeForm();
    } catch (error: unknown) {
      const status = isAxiosError(error) ? error.response?.status : undefined;
      if (status === 401) onAccessDenied(401);
      else if (status === 403) onError('Não foi possível validar a exclusão. Recarregue a página e tente novamente.');
      else if (status === 404) onError('O evento ou a categoria não foi encontrado. Recarregue a página para conferir.');
      else if (status === 409) {
        setGiftCount(null);
        onError('Os presentes desta categoria mudaram. Clique em Excluir categoria para conferir a quantidade e confirmar novamente.');
      }
      else onError('Não foi possível confirmar a exclusão. Recarregue a página e confira a lista antes de tentar novamente.');
    } finally {
      pending.current = false;
      setSaving(false);
      setDeleting(false);
      onSavingChange(false);
    }
  }

  return (
    <section id="categorias" aria-labelledby="categories-heading">
      <AdminSectionHeader id="categories-heading" title="Categorias de presentes"
        description="Organize os presentes por categoria para facilitar a busca dos convidados."
        action={state.status === 'loaded' && form.mode === 'closed' && <button id="create-category" type="button" className={styles.primary} disabled={saving} onClick={(event) => { trigger.current = event.currentTarget; onError(''); setConfirmation(''); setForm({ mode: 'create' }); }}><Plus size={16} aria-hidden="true" />Cadastrar categoria</button>} />
      {confirmation && <p role="status">{confirmation}</p>}
      {state.status === 'loading' && <p role="status">Carregando categorias…</p>}
      {state.status === 'error' && <div><p>As categorias não estão disponíveis agora.</p><button type="button" className={styles.secondary} onClick={retry}>Tentar novamente</button></div>}
      {form.mode !== 'closed' && <GiftCategoryForm key={form.mode === 'edit' ? form.category.id : 'create'} category={form.mode === 'edit' ? form.category : undefined} pending={saving} deleting={deleting} checkingDeletion={checkingDeletion} giftCount={giftCount} onPrepareDelete={() => void prepareDelete()} onCancelDelete={() => { setGiftCount(null); onError(''); }} onDelete={() => void remove()} onSubmit={(request) => void save(request)} onCancel={closeForm} onError={onError} />}
      {items.length > 0 && <AdminSearch label="Buscar categorias" placeholder="Nome da categoria" value={query}
        onChange={setQuery} result={describeSearchResults(visibleCategories.length, items.length, 'categoria', 'categorias')} />}
      {state.status === 'loaded' && !items.length && form.mode === 'closed' && <div className={styles.empty}><Tags size={28} strokeWidth={1.25} aria-hidden="true" /><h2>A primeira categoria</h2><p>Crie categorias como Cozinha, Mesa posta e Cama e banho.</p></div>}
      {items.length > 0 && !visibleCategories.length && <div className={styles.empty}><h2>Nenhuma categoria encontrada</h2><p>Busque por outro nome.</p></div>}
      {visibleCategories.length > 0 && <ul className={styles.list}>{visibleCategories.map((category) => <li key={category.id} className={styles.category}>
        <div className={styles.details}><h2>{category.name}</h2><p>Ordem de exibição <span>{category.displayOrder}</span></p></div>
        <button type="button" className={styles.secondary} disabled={saving || form.mode !== 'closed'} aria-label={`Editar categoria ${category.name}`} onClick={(event) => { trigger.current = event.currentTarget; onError(''); setConfirmation(''); setForm({ mode: 'edit', category }); }}><Pencil size={15} aria-hidden="true" />Editar</button>
      </li>)}</ul>}
    </section>
  );
}
