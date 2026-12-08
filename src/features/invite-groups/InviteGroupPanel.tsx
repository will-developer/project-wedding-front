import { useId, useRef } from 'react';
import { ChevronDown, Pencil, Trash2 } from 'lucide-react';
import { AdminGuestRsvpRow } from './AdminGuestRsvpRow';
import { InviteCode } from './InviteCode';
import { InviteGroupDetailsForm } from './InviteGroupDetailsForm';
import type { InviteGroupDetails, InviteGroupGuest, InviteGroupResponse } from './inviteGroups.types';
import styles from './InviteGroups.module.css';

interface InviteGroupPanelProps {
  group: InviteGroupResponse;
  expanded: boolean;
  editing: boolean;
  busy: boolean;
  savingDetails: boolean;
  savingGuestId: string | null;
  onToggle: () => void;
  onEdit: () => void;
  onCancelEdit: () => void;
  onSaveDetails: (details: InviteGroupDetails) => Promise<boolean>;
  onSaveRsvp: (guestId: string, attending: boolean) => Promise<boolean>;
  onSaveSupplier: (guestId: string, supplier: boolean) => Promise<boolean>;
  onRemoveGroup: () => void;
  onRotateCode: () => void;
  onRemoveGuest: (guest: InviteGroupGuest) => void;
  onError: (message: string) => void;
}

export function InviteGroupPanel({
  group, expanded, editing, busy, savingDetails, savingGuestId, onToggle, onEdit, onCancelEdit,
  onSaveDetails, onSaveRsvp, onSaveSupplier, onRemoveGroup, onRotateCode, onRemoveGuest, onError,
}: InviteGroupPanelProps) {
  const panelId = useId();
  const editButton = useRef<HTMLButtonElement>(null);
  const confirmed = group.guests.filter((guest) => guest.rsvpStatus === 'confirmed').length;
  const inviteCode = group.guests.some((guest) => !guest.isSupplier) ? group.inviteCode : null;

  function focusEditButton() {
    requestAnimationFrame(() => editButton.current?.focus());
  }

  return (
    <li className={styles.group}>
      <h2 className={styles.groupTitle}>
        <button type="button" className={styles.groupToggle} aria-expanded={expanded} aria-controls={panelId}
          aria-disabled={busy || editing || undefined}
          onClick={() => { if (!busy && !editing) onToggle(); }}>
          <span className={styles.groupName}>{group.groupName}</span>
          <span className={styles.groupCounts}>
            <span>{group.guests.length} {group.guests.length === 1 ? 'pessoa' : 'pessoas'}</span>
            <span>{confirmed} {confirmed === 1 ? 'presença confirmada' : 'presenças confirmadas'}</span>
          </span>
          <ChevronDown size={19} className={styles.chevron} aria-hidden="true" />
        </button>
      </h2>
      <div id={panelId} hidden={!expanded}>
        {expanded && <div className={styles.groupBody}>
          <div className={styles.groupUtilities}>
            {inviteCode
              ? <InviteCode code={inviteCode} groupName={group.groupName} onError={onError} />
              : <div className={styles.code}>
                  <span>Código do convite</span>
                  <span aria-hidden="true">—</span>
                  <span className={styles.hidden}>Sem código do convite</span>
                </div>}
            {!editing && <div className={styles.groupActions}><button ref={editButton} type="button" className={styles.secondary} disabled={busy} onClick={onEdit}>
              <Pencil size={15} aria-hidden="true" />Editar dados
            </button>
              {inviteCode && <button type="button" className={styles.secondary} disabled={busy} onClick={onRotateCode}>
                Trocar código
              </button>}
              <button type="button" className={styles.removeGroup} disabled={busy} onClick={onRemoveGroup}>
                <Trash2 size={15} aria-hidden="true" />Remover grupo
              </button>
            </div>}
          </div>
          {editing ? (
            <InviteGroupDetailsForm group={group} pending={savingDetails}
              onSave={(details) => { void onSaveDetails(details).then((saved) => { if (saved) focusEditButton(); }); }}
              onCancel={() => { onCancelEdit(); focusEditButton(); }} />
          ) : group.notes && <div className={styles.notes}><h3>Observações</h3><p>{group.notes}</p></div>}
          <h3 className={styles.peopleHeading}>Pessoas do grupo</h3>
          <ul className={styles.people}>
            {group.guests.map((guest) => <AdminGuestRsvpRow key={guest.id} guest={guest}
              pending={savingGuestId === guest.id} disabled={busy || editing} onSave={onSaveRsvp}
              onSaveSupplier={onSaveSupplier} onRemove={group.guests.length > 1 ? () => onRemoveGuest(guest) : undefined} />)}
          </ul>
        </div>}
      </div>
    </li>
  );
}
