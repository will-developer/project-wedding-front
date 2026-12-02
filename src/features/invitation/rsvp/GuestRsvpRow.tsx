import { useId } from 'react';
import type { GuestResponse } from '../invitation.types';
import styles from './GuestRsvpPage.module.css';

interface GuestRsvpRowProps {
  guest: GuestResponse;
  attending: boolean | undefined;
  invalid: boolean;
  disabled: boolean;
  onChange: (attending: boolean) => void;
}

export function GuestRsvpRow({ guest, attending, invalid, disabled, onChange }: GuestRsvpRowProps) {
  const errorId = useId();
  return <fieldset className={styles.person} disabled={disabled} aria-describedby={invalid ? errorId : undefined}>
    <legend className={styles.guestName}>{guest.name}{guest.isChild && <span className={styles.child} role="img" aria-label="Criança" title="Criança">🧸</span>}</legend>
    <div className={styles.choices} data-invalid={invalid || undefined}>
      {[true, false].map((answer) => <label key={String(answer)}>
        <input type="radio" name={`guest-${guest.id}`} value={String(answer)} checked={attending === answer} onChange={() => onChange(answer)} required aria-invalid={invalid || undefined} />
        <span>{answer ? (guest.isChild ? 'Vai participar' : 'Estarei lá') : (guest.isChild ? 'Não poderá ir' : 'Não poderei ir')}</span>
      </label>)}
    </div>
    {invalid && <p className={styles.error} id={errorId}>Escolha uma resposta para {guest.name}.</p>}
  </fieldset>;
}
