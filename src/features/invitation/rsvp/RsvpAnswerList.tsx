import type { GuestResponse } from '../invitation.types';
import styles from './GuestRsvpPage.module.css';

export interface RsvpAnswer {
  guest: GuestResponse;
  attending: boolean;
}

export function RsvpAnswerList({ answers }: { answers: RsvpAnswer[] }) {
  return <ul className={styles.answerList}>
    {answers.map(({ guest, attending }) => <li key={guest.id}>
      <span className={styles.guestName}>{guest.name}</span>
      <span data-attending={attending}>{attending ? 'Presença confirmada' : 'Não poderá ir'}</span>
    </li>)}
  </ul>;
}
