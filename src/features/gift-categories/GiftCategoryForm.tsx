import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Trash2 } from 'lucide-react';
import type { GiftCategoryRequest, GiftCategoryResponse } from './giftCategories.types';
import styles from './GiftCategories.module.css';

interface GiftCategoryFormProps {
  category?: GiftCategoryResponse;
  pending: boolean;
  deleting: boolean;
  checkingDeletion: boolean;
  giftCount: number | null;
  onPrepareDelete: () => void;
  onCancelDelete: () => void;
  onDelete: () => void;
  onSubmit: (request: GiftCategoryRequest) => void;
  onCancel: () => void;
  onError: (message: string) => void;
}

export function GiftCategoryForm({ category, pending, deleting, checkingDeletion, giftCount, onPrepareDelete, onCancelDelete, onDelete, onSubmit, onCancel, onError }: GiftCategoryFormProps) {
  const [name, setName] = useState(category?.name ?? '');
  const [displayOrder, setDisplayOrder] = useState(String(category?.displayOrder ?? 0));
  const heading = useRef<HTMLHeadingElement>(null);
  const confirmDelete = giftCount !== null;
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
      <h2 ref={heading} tabIndex={-1}>{category ? 'Editar categoria' : 'Nova categoria'}</h2>
      <fieldset className={styles.fields} disabled={pending || confirmDelete}>
        <legend className={styles.hidden}>Dados da categoria</legend>
        <label className={styles.field} htmlFor="category-name"><span>Nome da categoria</span><input id="category-name" name="categoryName" value={name} onChange={(event) => setName(event.target.value)} maxLength={80} required /></label>
        <label className={styles.field} htmlFor="category-order"><span>Ordem de exibição</span><input id="category-order" name="categoryOrder" type="number" inputMode="numeric" min={0} max={2147483647} step={1} value={displayOrder} onChange={(event) => setDisplayOrder(event.target.value)} aria-describedby="category-order-hint" required /><small id="category-order-hint">Números menores aparecem primeiro na lista de presentes.</small></label>
      </fieldset>
      {!confirmDelete && <div className={styles.formFooter}>
        {category && <button ref={deleteTrigger} type="button" className={styles.deleteTrigger} disabled={pending} onClick={onPrepareDelete}><Trash2 size={16} strokeWidth={1.75} aria-hidden="true" />{checkingDeletion ? 'Verificando presentes…' : 'Excluir categoria'}</button>}
        <div className={styles.actions}><button type="button" className={styles.secondary} disabled={pending} onClick={onCancel}>Cancelar</button><button type="submit" className={styles.primary} disabled={pending}>{pending && !checkingDeletion ? 'Salvando…' : category ? 'Salvar alterações' : 'Cadastrar categoria'}</button></div>
      </div>}
      {category && giftCount !== null && <div className={styles.deleteArea}>
        <div role="group" aria-labelledby="delete-category-heading">
          <h3 id="delete-category-heading">Excluir {category.name}?</h3>
          {giftCount > 0 ? <><p>Esta categoria tem <strong>{giftCount} {giftCount === 1 ? 'presente cadastrado' : 'presentes cadastrados'}</strong>. Ao continuar, a categoria e todos esses presentes serão excluídos. Esta ação não pode ser desfeita.</p><p>Recomendamos mover os presentes para outra categoria antes de excluir, caso queira mantê-los.</p></> : <p>Esta categoria não possui presentes. Deseja excluí-la? Esta ação não pode ser desfeita.</p>}
          <div className={styles.deleteActions}><button ref={keepCategory} type="button" className={styles.secondary} disabled={pending} onClick={() => { onCancelDelete(); requestAnimationFrame(() => deleteTrigger.current?.focus()); }}>Manter categoria</button><button type="button" className={styles.danger} disabled={pending} onClick={onDelete}>{deleting ? 'Excluindo…' : giftCount > 0 ? 'Excluir categoria e presentes' : 'Confirmar exclusão'}</button></div>
        </div>
      </div>}
    </form>
  );
}
