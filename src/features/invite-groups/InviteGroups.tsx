import { AdminSectionHeader } from '../../components/ui/AdminSectionHeader';
import { AdminSearch } from '../../components/ui/AdminSearch';
import { useRef, useState } from 'react';
import { useAdminEventList } from '../../lib/useAdminEventList';
import { describeSearchResults } from '../../lib/filterBySearch';
import { isAxiosError } from 'axios';
import { Plus, Users } from 'lucide-react';
import { InviteGroupForm } from './InviteGroupForm';
import { InviteGroupPanel } from './InviteGroupPanel';
import { filterInviteGroups } from './filterInviteGroups';
import { createInviteGroup, getInviteGroups, updateAdminGuestRsvp, updateAdminGuestSupplier, updateInviteGroup } from './inviteGroups.api';
import type { InviteGroupGuest, InviteGroupResponse } from './inviteGroups.types';
import styles from './InviteGroups.module.css';

interface InviteGroupsProps {
  eventId: string;
  onError: (message: string) => void;
  onAccessDenied: (status: 401 | 403) => void;
  onSavingChange: (pending: boolean) => void;
}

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
  const pending = useRef(false);

  async function saveGroup(action: () => Promise<InviteGroupResponse>, mode: 'create' | 'edit'): Promise<boolean> {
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
      setFeedback(mode === 'edit' ? 'Dados do grupo atualizados.' : group.inviteCode
        ? 'Grupo criado. Você já pode copiar o código ou exportar o QR Code.'
        : 'Grupo de fornecedores criado com presença confirmada.');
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
      <p className={feedback ? styles.feedback : styles.hidden} role="status">{feedback}</p>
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
          onError={onError} />
      ))}</ul>}
    </section>
  );
}
