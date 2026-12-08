import { AdminSectionHeader } from '../../components/ui/AdminSectionHeader';
import { AdminSearch } from '../../components/ui/AdminSearch';
import { ModalDialog } from '../../components/ui/ModalDialog';
import { useRef, useState } from 'react';
import { useAdminEventList } from '../../lib/useAdminEventList';
import { describeSearchResults } from '../../lib/filterBySearch';
import { isAxiosError } from 'axios';
import { Plus, Users } from 'lucide-react';
import { InviteGroupForm } from './InviteGroupForm';
import { InviteGroupPanel } from './InviteGroupPanel';
import { filterInviteGroups } from './filterInviteGroups';
import { createInviteGroup, deleteInviteGroup, deleteInviteGuest, getInviteGroups, rotateInviteCode, updateAdminGuestRsvp, updateAdminGuestSupplier, updateInviteGroup } from './inviteGroups.api';
import type { InviteGroupGuest, InviteGroupResponse } from './inviteGroups.types';
import styles from './InviteGroups.module.css';

interface InviteGroupsProps {
  eventId: string;
  onError: (message: string) => void;
  onAccessDenied: (status: 401 | 403) => void;
  onSavingChange: (pending: boolean) => void;
}

type Removal = { group: InviteGroupResponse; guest?: InviteGroupGuest };

const removalErrors: Record<string, string> = {
  INVITE_GROUP_HAS_ORDERS: 'Este grupo tem pedidos de presente vinculados e precisa permanecer cadastrado.',
  INVITE_GUEST_HAS_ORDERS: 'Esta pessoa está identificada em pedidos de presente e precisa permanecer cadastrada.',
  INVITE_GROUP_LAST_MEMBER: 'Esta é a última pessoa do grupo. Atualize a lista e use Remover grupo.',
};

export function InviteGroups({ eventId, onError, onAccessDenied, onSavingChange }: InviteGroupsProps) {
  const { state, updateItems, retry } = useAdminEventList({
    eventId,
    load: getInviteGroups,
    onError,
    onAccessDenied,
    errorMessage: 'Não foi possível carregar os grupos de convidados. Tente novamente.',
    forbiddenMessage: 'Não foi possível acessar os convidados. Confira as permissões e tente novamente.',
  });
  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [savingGuestId, setSavingGuestId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [removal, setRemoval] = useState<Removal | null>(null);
  const [removalError, setRemovalError] = useState('');
  const [rotatingGroup, setRotatingGroup] = useState<InviteGroupResponse | null>(null);
  const feedbackRef = useRef<HTMLParagraphElement>(null);
  const pending = useRef(false);

  async function saveGroup(action: () => Promise<InviteGroupResponse>, mode: 'create' | 'edit' | 'rotate'): Promise<boolean> {
    if (pending.current || state.status !== 'loaded') return false;
    pending.current = true;
    setSaving(true);
    onSavingChange(true);
    onError('');
    setFeedback('');
    try {
      const group = await action();
      updateItems((groups) => [...groups.filter((item) => item.id !== group.id), group]
        .sort((a, b) => a.groupName.localeCompare(b.groupName, 'pt-BR')));
      setCreating(false);
      setEditingId(null);
      setExpandedId(group.id);
      if (mode === 'create' || !filterInviteGroups([group], query).length) setQuery('');
      if (mode === 'rotate') {
        setFeedback(group.inviteCode ? 'Código atualizado. Use o novo QR Code no convite.'
          : 'Este grupo está sem convite ativo.');
      } else if (mode === 'edit') {
        setFeedback('Dados do grupo atualizados.');
      } else {
        setFeedback(group.inviteCode ? 'Grupo criado. Você já pode copiar o código ou exportar o QR Code.'
          : 'Grupo de fornecedores criado com presença confirmada.');
      }
      return true;
    } catch (error: unknown) {
      const status = isAxiosError(error) ? error.response?.status : undefined;
      if (status === 401) onAccessDenied(401);
      else if (status === 400) onError(mode === 'edit' ? 'Confira o nome do grupo. O limite é de 160 caracteres.' : 'Confira o nome do grupo e os nomes das pessoas. Cada nome deve ter até 160 caracteres.');
      else if (status === 403) onError('Não foi possível validar o salvamento. Recarregue a página e tente novamente.');
      else if (status === 404) onError('O evento ou o grupo não foi encontrado. Recarregue a página para conferir.');
      else onError('Não foi possível confirmar o salvamento do grupo. Recarregue a página e confira a lista antes de tentar novamente.');
      return false;
    } finally {
      pending.current = false;
      setSaving(false);
      onSavingChange(false);
    }
  }

  function openRemoval(target: Removal) {
    setRemovalError('');
    setRemoval(target);
  }

  async function confirmRemoval() {
    if (!removal || pending.current || state.status !== 'loaded') return;
    pending.current = true;
    setSaving(true);
    onSavingChange(true);
    setRemovalError('');
    setFeedback('');
    try {
      if (removal.guest) {
        const group = await deleteInviteGuest(eventId, removal.guest.id);
        updateItems((items) => items.map((item) => item.id === group.id ? group : item));
        setFeedback(`${removal.guest.name} foi removido do grupo.`);
      } else {
        await deleteInviteGroup(eventId, removal.group.id);
        updateItems((items) => items.filter((item) => item.id !== removal.group.id));
        setExpandedId(null);
        setFeedback(`O grupo ${removal.group.groupName} foi removido.`);
      }
      setRemoval(null);
      requestAnimationFrame(() => feedbackRef.current?.focus());
    } catch (error: unknown) {
      const response = isAxiosError<{ code?: string }>(error) ? error.response : undefined;
      if (response?.status === 401) onAccessDenied(401);
      else if (response?.status === 404) setRemovalError('Este cadastro não foi encontrado. Feche e atualize a lista.');
      else setRemovalError(removalErrors[response?.data?.code ?? ''] ?? 'Não foi possível confirmar a remoção. Feche e atualize a lista antes de tentar novamente.');
    } finally {
      pending.current = false;
      setSaving(false);
      onSavingChange(false);
    }
  }

  async function saveGuest(guestId: string, action: () => Promise<InviteGroupGuest | InviteGroupResponse>, operation: 'rsvp' | 'supplier'): Promise<boolean> {
    if (pending.current || state.status !== 'loaded') return false;
    pending.current = true;
    setSavingGuestId(guestId);
    onSavingChange(true);
    onError('');
    setFeedback('');
    try {
      const updated = await action();
      if ('guests' in updated) {
        updateItems((groups) => groups.map((group) => group.id === updated.id ? updated : group));
        setFeedback('Marcação de fornecedor atualizada.');
      } else {
        updateItems((groups) => groups.map((group) => {
          if (!group.guests.some((person) => person.id === updated.id)) return group;
          return { ...group, guests: group.guests.map((person) => person.id === updated.id ? updated : person) };
        }));
        setFeedback(`Resposta de ${updated.name} atualizada.`);
      }
      return true;
    } catch (error: unknown) {
      const status = isAxiosError(error) ? error.response?.status : undefined;
      if (status === 401) onAccessDenied(401);
      else if (status === 403) onError('Não foi possível autorizar a alteração. Recarregue a página e tente novamente.');
      else if (status === 404) onError('O convidado não foi encontrado neste evento. Recarregue a página para atualizar a lista.');
      else if (status === 400 && operation === 'rsvp') onError('Escolha se a presença está confirmada ou recusada.');
      else onError('Não foi possível confirmar a alteração. Recarregue a página e confira o status antes de tentar novamente.');
      return false;
    } finally {
      pending.current = false;
      setSavingGuestId(null);
      onSavingChange(false);
    }
  }

  const groups = state.status === 'loaded' ? state.items : [];
  const visibleGroups = filterInviteGroups(groups, query);
  const busy = saving || savingGuestId !== null;

  return (
    <section id="convidados" className={styles.section} aria-labelledby="groups-heading">
      <AdminSectionHeader id="groups-heading" title="Grupos de convidados"
        description="Gerencie os convites e confira quem confirmou presença."
        action={state.status === 'loaded' && !creating && <button type="button" className={styles.primary} disabled={busy || editingId !== null} onClick={() => { onError(''); setFeedback(''); setCreating(true); setExpandedId(null); }}><Plus size={16} aria-hidden="true" />Criar grupo</button>} />
      <p ref={feedbackRef} tabIndex={-1} className={feedback ? styles.feedback : styles.hidden} role="status">{feedback}</p>
      {state.status === 'loading' && <p role="status">Carregando convidados…</p>}
      {state.status === 'error' && <div><p>Os grupos não estão disponíveis agora.</p><button type="button" className={styles.secondary} onClick={retry}>Tentar novamente</button></div>}
      {creating && <InviteGroupForm pending={busy} onSubmit={(request) => { void saveGroup(() => createInviteGroup(eventId, request), 'create'); }}
        onError={onError} onCancel={() => { setCreating(false); onError(''); }} />}
      {groups.length > 0 && <AdminSearch label="Buscar convidados" placeholder="Grupo, pessoa ou código"
        value={query} onChange={setQuery} disabled={busy || editingId !== null}
        result={describeSearchResults(visibleGroups.length, groups.length, 'grupo', 'grupos')} />}
      {state.status === 'loaded' && !groups.length && !creating && <div className={styles.empty}><Users size={28} strokeWidth={1.25} aria-hidden="true" /><h2>Sua lista começa aqui</h2><p>Crie um grupo para uma família, um casal ou uma pessoa.</p></div>}
      {groups.length > 0 && !visibleGroups.length && <div className={styles.empty}><h2>Nenhum grupo encontrado</h2><p>Tente outro nome ou código de convite.</p></div>}
      {visibleGroups.length > 0 && <ul className={styles.list}>{visibleGroups.map((group) => (
        <InviteGroupPanel key={group.id} group={group} expanded={expandedId === group.id} editing={editingId === group.id}
          busy={busy || creating || (editingId !== null && editingId !== group.id)} savingDetails={saving} savingGuestId={savingGuestId}
          onToggle={() => setExpandedId((id) => id === group.id ? null : group.id)}
          onEdit={() => { setEditingId(group.id); setFeedback(''); onError(''); }}
          onCancelEdit={() => { setEditingId(null); onError(''); }}
          onSaveDetails={(details) => saveGroup(() => updateInviteGroup(eventId, group.id, details), 'edit')}
          onSaveRsvp={(id, attending) => saveGuest(id, () => updateAdminGuestRsvp(eventId, id, attending), 'rsvp')}
          onSaveSupplier={(id, supplier) => saveGuest(id, () => updateAdminGuestSupplier(eventId, id, supplier), 'supplier')}
          onRemoveGroup={() => openRemoval({ group })}
          onRotateCode={() => setRotatingGroup(group)}
          onRemoveGuest={(guest) => openRemoval({ group, guest })}
          onError={onError} />
      ))}</ul>}
      {rotatingGroup && <ModalDialog className={styles.removalDialog} aria-labelledby="invite-rotate-title"
        aria-describedby="invite-rotate-detail" onCancel={(event) => { event.preventDefault(); if (!saving) setRotatingGroup(null); }}>
        <h2 id="invite-rotate-title">Trocar o código de {rotatingGroup.groupName}?</h2>
        <p id="invite-rotate-detail">O código, o QR Code e os acessos atuais perderão a validade. Os convidados precisarão do novo convite.</p>
        <div className={styles.removalActions}>
          <button className={styles.secondary} type="button" disabled={saving} onClick={() => setRotatingGroup(null)}>Cancelar</button>
          <button className={styles.secondary} type="button" disabled={saving} onClick={() => {
            void saveGroup(() => rotateInviteCode(eventId, rotatingGroup.id), 'rotate').then(() => setRotatingGroup(null));
          }}>{saving ? 'Trocando…' : 'Trocar código'}</button>
        </div>
      </ModalDialog>}
      {removal && <ModalDialog className={styles.removalDialog} aria-labelledby="invite-removal-title"
        aria-describedby="invite-removal-detail" onCancel={(event) => { event.preventDefault(); if (!saving) setRemoval(null); }}>
        <h2 id="invite-removal-title">{removal.guest ? `Remover ${removal.guest.name}?` : `Remover o grupo ${removal.group.groupName}?`}</h2>
        <p id="invite-removal-detail">{removal.guest
          ? 'A pessoa e a resposta de presença serão removidas deste grupo.'
          : 'Todas as pessoas, as respostas de presença e o convite deste grupo serão removidos.'}</p>
        {removalError && <p role="alert" className={styles.removalError}>{removalError}</p>}
        <div className={styles.removalActions}>
          <button className={styles.secondary} type="button" disabled={saving} onClick={() => setRemoval(null)}>Cancelar</button>
          <button className={styles.removeGroup} type="button" disabled={saving} onClick={() => void confirmRemoval()}>
            {saving ? 'Removendo…' : removal.guest ? 'Remover pessoa' : 'Remover grupo'}
          </button>
        </div>
      </ModalDialog>}
    </section>
  );
}
