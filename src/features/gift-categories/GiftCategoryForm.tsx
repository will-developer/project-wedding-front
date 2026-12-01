import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { GiftCategoryRequest, GiftCategoryResponse } from './giftCategories.types';
import styles from './GiftCategories.module.css';

interface GiftCategoryFormProps {
  category?: GiftCategoryResponse;
  pending: boolean;
  deleting: boolean;
  onDelete: () => void;
  onSubmit: (request: GiftCategoryRequest) => void;
  onCancel: () => void;
  onError: (message: string) => void;
}

export function GiftCategoryForm({ category, pending, deleting, onDelete, onSubmit, onCancel, onError }: GiftCategoryFormProps) {
  const [name, setName] = useState(category?.name ?? '');
  const [displayOrder, setDisplayOrder] = useState(String(category?.displayOrder ?? 0));
  const heading = useRef<HTMLHeadingElement>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const deleteTrigger = useRef<HTMLButtonElement>(null);
  const keepCategory = useRef<HTMLButtonElement>(null);

  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => { if (confirmDelete) keepCategory.current?.focus(); }, [confirmDelete]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || confirmDelete) return;
    function fail(field: string, message: string) {
      event.currentTarget.querySelector<HTMLInputElement>(`[name="${field}"]`)?.focus();
      onError(message);
    }
    if (!name.trim() || name.length > 80) {
      fail('categoryName', 'Preencha o nome da categoria com até 80 caracteres.');
      return;
    }
    const order = Number(displayOrder);
    if (!/^\d+$/.test(displayOrder) || !Number.isInteger(order) || order < 0 || order > 2147483647) {
      fail('categoryOrder', 'Informe uma ordem inteira entre 0 e 2.147.483.647.');
      return;
    }
    onSubmit({ name: name.trim(), displayOrder: order });
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate aria-busy={pending}>
      <h3 ref={heading} tabIndex={-1}>{category ? 'Editar categoria' : 'Nova categoria'}</h3>
      <fieldset className={styles.fields} disabled={pending || confirmDelete}>
        <legend className={styles.hidden}>Dados da categoria</legend>
        <label className={styles.field} htmlFor="category-name"><span>Nome da categoria</span><input id="category-name" name="categoryName" value={name} onChange={(event) => setName(event.target.value)} maxLength={80} required /></label>
        <label className={styles.field} htmlFor="category-order"><span>Ordem de exibição</span><input id="category-order" name="categoryOrder" type="number" inputMode="numeric" min={0} max={2147483647} step={1} value={displayOrder} onChange={(event) => setDisplayOrder(event.target.value)} aria-describedby="category-order-hint" required /><small id="category-order-hint">Números menores aparecem primeiro na lista de presentes.</small></label>
      </fieldset>
      {!confirmDelete && <div className={styles.actions}><button type="button" className={styles.secondary} disabled={pending} onClick={onCancel}>Cancelar</button><button type="submit" className={styles.primary} disabled={pending}>{pending ? 'Salvando…' : category ? 'Salvar alterações' : 'Cadastrar categoria'}</button></div>}
      {category && <div className={styles.deleteArea}>
        {!confirmDelete ? <button ref={deleteTrigger} type="button" className={styles.danger} disabled={pending} onClick={() => { onError(''); setConfirmDelete(true); }}>Excluir categoria</button> : <div role="group" aria-labelledby="delete-category-heading">
          <h4 id="delete-category-heading">Excluir {category.name}?</h4>
          <p>Esta ação não pode ser desfeita. Se houver presentes vinculados, será preciso movê-los para outra categoria primeiro.</p>
          <div className={styles.deleteActions}><button ref={keepCategory} type="button" className={styles.secondary} disabled={pending} onClick={() => { setConfirmDelete(false); onError(''); requestAnimationFrame(() => deleteTrigger.current?.focus()); }}>Manter categoria</button><button type="button" className={styles.danger} disabled={pending} onClick={onDelete}>{deleting ? 'Excluindo…' : 'Confirmar exclusão'}</button></div>
        </div>}
      </div>}
    </form>
  );
}
