import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Pencil } from 'lucide-react';
import type { InviteGroupGuest } from './inviteGroups.types';
import styles from './InviteGroups.module.css';

interface AdminGuestRsvpRowProps {
  guest: InviteGroupGuest;
  pending: boolean;
  disabled: boolean;
  onSave: (guestId: string, attending: boolean) => Promise<boolean>;
}

const statusLabels: Record<string, string> = { pending: 'Pendente', confirmed: 'Confirmada', declined: 'Recusada', expired: 'Prazo encerrado' };

function selectedStatus(guest: InviteGroupGuest) {
  return guest.rsvpStatus === 'confirmed' || guest.rsvpStatus === 'declined' ? guest.rsvpStatus : '';
}

export function AdminGuestRsvpRow({ guest, pending, disabled, onSave }: AdminGuestRsvpRowProps) {
  const [editing, setEditing] = useState(false);
  const [selection, setSelection] = useState('');
  const editButton = useRef<HTMLButtonElement>(null);
  const wasEditing = useRef(false);
  const select = useRef<HTMLSelectElement>(null);

  useEffect(() => {
    if (editing) select.current?.focus();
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
      <label className={styles.hidden} htmlFor={`rsvp-${guest.id}`}>Presença de {guest.name}</label>
      <select ref={select} id={`rsvp-${guest.id}`} value={selection} disabled={disabled} onChange={(event) => setSelection(event.target.value)}>
        <option value="" disabled>Escolha a resposta</option>
        <option value="confirmed">Confirmada</option>
        <option value="declined">Recusada</option>
      </select>
      <div className={styles.rsvpActions}>
        <button type="button" className={styles.secondary} disabled={pending} onClick={() => setEditing(false)}>Cancelar</button>
        <button type="submit" className={styles.primary} disabled={disabled || !selection || selection === selectedStatus(guest)}>{pending ? 'Salvando…' : 'Salvar'}</button>
      </div>
    </form> : <div className={styles.rsvpSummary}>
      <span className={styles.status}>{statusLabels[guest.rsvpStatus] ?? 'Não informado'}</span>
      <button ref={editButton} type="button" className={styles.editRsvp} disabled={disabled} aria-label={`Alterar presença de ${guest.name}`} onClick={() => { setSelection(selectedStatus(guest)); setEditing(true); }}><Pencil size={14} aria-hidden="true" />Alterar</button>
    </div>}
  </li>;
}
