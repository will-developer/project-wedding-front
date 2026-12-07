import floralRule from '../../assets/guest-landing/floral-rule.svg';
import type { GuestEventResponse } from '../invitation/invitation.types';
import { WeddingSchedule } from './WeddingSchedule';
import { WeddingVenueSection } from './WeddingVenueSection';
import styles from './WeddingDaySection.module.css';

export function WeddingDaySection({ event }: { event: GuestEventResponse }) {
  return (
    <div className={styles.day}>
      <div className={styles.corners} aria-hidden="true"><span /><span /><span /><span /></div>
      <WeddingVenueSection event={event} />
      <div className={styles.divider} data-home-motion="observe" aria-hidden="true"><img src={floralRule} alt="" width="1040" height="76" loading="lazy" /></div>
      <WeddingSchedule />
    </div>
  );
}
