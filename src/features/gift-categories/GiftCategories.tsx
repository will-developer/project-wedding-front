import { useEffect, useRef, useState } from 'react';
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
  onDeleted: () => void;
}

type CategoriesState = { status: 'loading' } | { status: 'error' } | { status: 'loaded'; categories: GiftCategoryResponse[] };
type FormState = { mode: 'closed' } | { mode: 'create' } | { mode: 'edit'; category: GiftCategoryResponse };

function sortCategories(categories: GiftCategoryResponse[]) {
  return [...categories].sort((a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name, 'pt-BR') || a.id.localeCompare(b.id));
}

export function GiftCategories({ eventId, onError, onAccessDenied, onSavingChange, onDeleted }: GiftCategoriesProps) {
  const [state, setState] = useState<CategoriesState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [form, setForm] = useState<FormState>({ mode: 'closed' });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [checkingDeletion, setCheckingDeletion] = useState(false);
  const [giftCount, setGiftCount] = useState<number | null>(null);
  const [confirmation, setConfirmation] = useState('');
  const pending = useRef(false);
  const trigger = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    void getGiftCategories(eventId, controller.signal).then((categories) => {
      if (!controller.signal.aborted) setState({ status: 'loaded', categories });
    }, (error: unknown) => {
      if (controller.signal.aborted) return;
      const status = isAxiosError(error) ? error.response?.status : undefined;
      if (status === 401) { onAccessDenied(401); return; }
      setState({ status: 'error' });
      onError(status === 403 ? 'Não foi possível acessar as categorias. Confira as permissões e tente novamente.' : 'Não foi possível carregar as categorias. Tente novamente.');
    });
    return () => controller.abort();
  }, [eventId, attempt, onError, onAccessDenied]);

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
      setState((current) => current.status === 'loaded' ? {
        status: 'loaded', categories: sortCategories([...current.categories.filter((item) => item.id !== category.id), category]),
      } : current);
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
      setState((current) => current.status === 'loaded' ? {
        status: 'loaded', categories: current.categories.filter((item) => item.id !== categoryId),
      } : current);
      setConfirmation(giftCount > 0 ? 'Categoria e presentes excluídos.' : 'Categoria excluída.');
      closeForm();
      onDeleted();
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
    <section id="categorias" className={styles.section} aria-labelledby="categories-heading">
      <header className={styles.heading}><div><h2 id="categories-heading">Categorias de presentes</h2><p>Organize os presentes por ambientes ou momentos da vida a dois.</p></div>
        {state.status === 'loaded' && form.mode === 'closed' && <button id="create-category" type="button" className={styles.primary} disabled={saving} onClick={(event) => { trigger.current = event.currentTarget; onError(''); setConfirmation(''); setForm({ mode: 'create' }); }}><Plus size={16} aria-hidden="true" />Cadastrar categoria</button>}
      </header>
      {confirmation && <p role="status">{confirmation}</p>}
      {state.status === 'loading' && <p role="status">Carregando categorias…</p>}
      {state.status === 'error' && <div><p>As categorias não estão disponíveis agora.</p><button type="button" className={styles.secondary} onClick={() => { onError(''); setState({ status: 'loading' }); setAttempt((value) => value + 1); }}>Tentar novamente</button></div>}
      {form.mode !== 'closed' && <GiftCategoryForm key={form.mode === 'edit' ? form.category.id : 'create'} category={form.mode === 'edit' ? form.category : undefined} pending={saving} deleting={deleting} checkingDeletion={checkingDeletion} giftCount={giftCount} onPrepareDelete={() => void prepareDelete()} onCancelDelete={() => { setGiftCount(null); onError(''); }} onDelete={() => void remove()} onSubmit={(request) => void save(request)} onCancel={closeForm} onError={onError} />}
      {state.status === 'loaded' && !state.categories.length && form.mode === 'closed' && <div className={styles.empty}><Tags size={28} strokeWidth={1.25} aria-hidden="true" /><h3>A primeira categoria</h3><p>Crie categorias como Cozinha, Mesa posta e Cama e banho.</p></div>}
      {state.status === 'loaded' && state.categories.length > 0 && <ul className={styles.list}>{state.categories.map((category) => <li key={category.id} className={styles.category}>
        <div className={styles.details}><h3>{category.name}</h3><p>Ordem de exibição: {category.displayOrder}</p></div>
        <button type="button" className={styles.secondary} disabled={saving || form.mode !== 'closed'} aria-label={`Editar categoria ${category.name}`} onClick={(event) => { trigger.current = event.currentTarget; onError(''); setConfirmation(''); setForm({ mode: 'edit', category }); }}><Pencil size={15} aria-hidden="true" />Editar</button>
      </li>)}</ul>}
    </section>
  );
}
