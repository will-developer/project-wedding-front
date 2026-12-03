import { useId } from 'react';
import type { InviteGroupDetails } from './inviteGroups.types';
import styles from './InviteGroups.module.css';

interface InviteGroupDetailsFieldsProps {
  value: InviteGroupDetails;
  onChange: (value: InviteGroupDetails) => void;
}

export function InviteGroupDetailsFields({ value, onChange }: InviteGroupDetailsFieldsProps) {
  const id = useId();
  return (
    <>
      <label className={styles.field} htmlFor={`${id}-name`}>
        <span>Nome do grupo</span>
        <input id={`${id}-name`} type="text" value={value.groupName} maxLength={160} required
          placeholder="Ex.: Família Oliveira" onChange={(event) => onChange({ ...value, groupName: event.target.value })} />
      </label>
      <label className={styles.field} htmlFor={`${id}-notes`}>
        <span>Observações <small>(opcional)</small></span>
        <textarea id={`${id}-notes`} rows={3} value={value.notes ?? ''}
          onChange={(event) => onChange({ ...value, notes: event.target.value })} />
      </label>
    </>
  );
}
