import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import type { InviteGroupGuest } from './inviteGroups.types';
import styles from './InviteGroups.module.css';

interface AdminGuestRsvpRowProps {
  guest: InviteGroupGuest;
  pending: boolean;
  disabled: boolean;
  onSave: (guestId: string, attending: boolean) => Promise<boolean>;
  onSaveSupplier: (guestId: string, supplier: boolean) => Promise<boolean>;
  onRemove?: () => void;
}

const statusLabels: Record<string, string> = { pending: 'Pendente', confirmed: 'Confirmada', declined: 'Recusada', expired: 'Prazo encerrado' };

function selectedStatus(guest: InviteGroupGuest) {
  return guest.rsvpStatus === 'confirmed' || guest.rsvpStatus === 'declined' ? guest.rsvpStatus : '';
}

export function AdminGuestRsvpRow({ guest, pending, disabled, onSave, onSaveSupplier, onRemove }: AdminGuestRsvpRowProps) {
  const [editing, setEditing] = useState(false);
  const [selection, setSelection] = useState('');
  const editButton = useRef<HTMLButtonElement>(null);
  const wasEditing = useRef(false);
  const choices = useRef<HTMLFieldSetElement>(null);
  const keyboardEditing = useRef(false);

  useEffect(() => {
    if (editing && keyboardEditing.current) {
      (choices.current?.querySelector<HTMLInputElement>('input:checked') ?? choices.current?.querySelector<HTMLInputElement>('input'))?.focus();
    }
    else if (wasEditing.current) editButton.current?.focus();
    wasEditing.current = editing;
  }, [editing]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (disabled || !selection || selection === selectedStatus(guest)) return;
    if (await onSave(guest.id, selection === 'confirmed')) setEditing(false);
  }

  return <li className={styles.guestRow} aria-busy={pending}>
    <span className={styles.guestName}>{guest.name}{guest.isChild && <small> · Criança</small>}</span>
    {editing ? <form className={styles.rsvpEditor} onSubmit={(event) => { void submit(event); }}>
      <fieldset ref={choices} className={styles.rsvpChoices} disabled={disabled}>
        <legend className={styles.hidden}>Presença de {guest.name}</legend>
        {(['confirmed', 'declined'] as const).map((status) => <label key={status}>
          <input type="radio" name={`rsvp-${guest.id}`} value={status} checked={selection === status} onChange={() => setSelection(status)} />
          <span>{statusLabels[status]}</span>
        </label>)}
      </fieldset>
      <div className={styles.rsvpActions}>
        <button type="button" className={styles.cancelRsvp} disabled={pending} onClick={() => setEditing(false)}>Cancelar</button>
        <button type="submit" className={styles.primary} disabled={disabled || !selection || selection === selectedStatus(guest)}>{pending ? 'Salvando…' : 'Salvar'}</button>
      </div>
    </form> : <div className={styles.rsvpSummary}>
      <label className={styles.checkbox}>
        <input type="checkbox" checked={guest.isSupplier ?? false} disabled={disabled}
          aria-label={`Marcar ${guest.name} como fornecedor`}
          onChange={(event) => void onSaveSupplier(guest.id, event.target.checked)} />
        Fornecedor
      </label>
      <span className={styles.status}>{statusLabels[guest.rsvpStatus] ?? 'Não informado'}</span>
      <button ref={editButton} type="button" className={styles.editRsvp} disabled={disabled} aria-label={`Alterar presença de ${guest.name}`} onClick={(event) => { keyboardEditing.current = event.currentTarget.matches(':focus-visible'); setSelection(selectedStatus(guest)); setEditing(true); }}><Pencil size={14} aria-hidden="true" />Alterar</button>
      {onRemove && <button type="button" className={styles.removeGuest} disabled={disabled}
        aria-label={`Remover ${guest.name}`} onClick={onRemove}><Trash2 size={14} aria-hidden="true" />Remover</button>}
    </div>}
  </li>;
}
