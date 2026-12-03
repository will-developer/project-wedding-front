import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { InviteGroupDetailsFields } from './InviteGroupDetailsFields';
import type { InviteGroupDetails } from './inviteGroups.types';
import styles from './InviteGroups.module.css';

interface InviteGroupDetailsFormProps {
  group: InviteGroupDetails;
  pending: boolean;
  onSave: (details: InviteGroupDetails) => void;
  onCancel: () => void;
}

export function InviteGroupDetailsForm({ group, pending, onSave, onCancel }: InviteGroupDetailsFormProps) {
  const [draft, setDraft] = useState<InviteGroupDetails>({ groupName: group.groupName, notes: group.notes });
  const form = useRef<HTMLFormElement>(null);
  const name = draft.groupName.trim();
  const notes = draft.notes?.trim() || null;
  const changed = name !== group.groupName || notes !== (group.notes?.trim() || null);

  useEffect(() => { form.current?.querySelector('input')?.focus(); }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!pending && changed && name) onSave({ groupName: name, notes });
  }

  return (
    <form ref={form} className={styles.detailsForm} aria-label="Editar dados do grupo" onSubmit={submit} aria-busy={pending}>
      <fieldset disabled={pending} className={styles.fields}>
        <legend className={styles.hidden}>Dados do grupo</legend>
        <InviteGroupDetailsFields value={draft} onChange={setDraft} />
      </fieldset>
      <div className={styles.detailsActions}>
        <button type="button" className={styles.secondary} disabled={pending} onClick={onCancel}>Cancelar</button>
        <button type="submit" className={styles.primary} disabled={pending || !changed || !name}>{pending ? 'Salvando…' : 'Salvar alterações'}</button>
      </div>
    </form>
  );
}
