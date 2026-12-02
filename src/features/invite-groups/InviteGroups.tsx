import { useEffect, useRef, useState } from 'react';
import { isAxiosError } from 'axios';
import { Plus, Search, Users, X } from 'lucide-react';
import { InviteGroupForm } from './InviteGroupForm';
import { InviteCode } from './InviteCode';
import { AdminGuestRsvpRow } from './AdminGuestRsvpRow';
import { filterInviteGroups } from './filterInviteGroups';
import { createInviteGroup, getInviteGroups, updateAdminGuestRsvp } from './inviteGroups.api';
import type { CreateInviteGroupRequest, InviteGroupResponse } from './inviteGroups.types';
import styles from './InviteGroups.module.css';

interface InviteGroupsProps {
  eventId: string;
  onError: (message: string) => void;
  onAccessDenied: (status: 401 | 403) => void;
  onSavingChange: (pending: boolean) => void;
}

type GroupsState = { status: 'loading' } | { status: 'error' } | { status: 'loaded'; groups: InviteGroupResponse[] };

export function InviteGroups({ eventId, onError, onAccessDenied, onSavingChange }: InviteGroupsProps) {
  const [state, setState] = useState<GroupsState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [created, setCreated] = useState(false);
  const [savingGuestId, setSavingGuestId] = useState<string | null>(null);
  const [rsvpFeedback, setRsvpFeedback] = useState('');
  const [query, setQuery] = useState('');
  const searchInput = useRef<HTMLInputElement>(null);
  const pending = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    void getInviteGroups(eventId, controller.signal).then((groups) => {
      if (!controller.signal.aborted) setState({ status: 'loaded', groups });
    }, (error: unknown) => {
      if (controller.signal.aborted) return;
      const status = isAxiosError(error) ? error.response?.status : undefined;
      if (status === 401) { onAccessDenied(401); return; }
      setState({ status: 'error' });
      onError(status === 403 ? 'Não foi possível acessar os convidados. Confira as permissões e tente novamente.' : 'Não foi possível carregar os grupos de convidados. Tente novamente.');
    });
    return () => controller.abort();
  }, [eventId, attempt, onError, onAccessDenied]);

  async function save(request: CreateInviteGroupRequest) {
    if (pending.current || state.status !== 'loaded') return;
    pending.current = true;
    setSaving(true);
    onSavingChange(true);
    onError('');
    try {
      const group = await createInviteGroup(eventId, request);
      setState((current) => current.status === 'loaded' ? { status: 'loaded', groups: [...current.groups, group].sort((a, b) => a.groupName.localeCompare(b.groupName, 'pt-BR')) } : current);
      setCreating(false);
      setCreated(true);
      setQuery('');
    } catch (error: unknown) {
      const status = isAxiosError(error) ? error.response?.status : undefined;
      if (status === 401) onAccessDenied(401);
      else if (status === 400) onError('Confira o nome do grupo e os nomes das pessoas. Cada nome deve ter até 160 caracteres.');
      else if (status === 403) onError('Não foi possível validar o cadastro. Recarregue a página e tente novamente.');
      else if (status === 404) onError('O evento não foi encontrado. Recarregue a página para conferir.');
      else onError('Não foi possível confirmar o cadastro do grupo. Recarregue a página e confira a lista antes de tentar novamente.');
    } finally {
      pending.current = false;
      setSaving(false);
      onSavingChange(false);
    }
  }

  async function saveRsvp(guestId: string, attending: boolean): Promise<boolean> {
    if (pending.current || state.status !== 'loaded') return false;
    pending.current = true;
    setSavingGuestId(guestId);
    onSavingChange(true);
    onError('');
    setRsvpFeedback('');
    try {
      const guest = await updateAdminGuestRsvp(eventId, guestId, attending);
      setState((current) => current.status === 'loaded' ? {
        ...current,
        groups: current.groups.map((group) => ({ ...group, guests: group.guests.map((person) => person.id === guest.id ? guest : person) })),
      } : current);
      setRsvpFeedback(`Resposta de ${guest.name} atualizada.`);
      return true;
    } catch (error: unknown) {
      const status = isAxiosError(error) ? error.response?.status : undefined;
      if (status === 401) onAccessDenied(401);
      else if (status === 403) onError('Não foi possível autorizar a alteração da presença. Recarregue a página e tente novamente.');
      else if (status === 404) onError('O convidado não foi encontrado neste evento. Recarregue a página para atualizar a lista.');
      else if (status === 400) onError('Escolha se a presença está confirmada ou recusada.');
      else onError('Não foi possível confirmar a alteração. Recarregue a página e confira o status antes de tentar novamente.');
      return false;
    } finally {
      pending.current = false;
      setSavingGuestId(null);
      onSavingChange(false);
    }
  }

  const visibleGroups = state.status === 'loaded' ? filterInviteGroups(state.groups, query) : [];

  function clearSearch() {
    setQuery('');
    searchInput.current?.focus();
  }

  return (
    <section id="convidados" className={styles.section} aria-labelledby="groups-heading">
      <header className={styles.heading}>
        <div><h2 id="groups-heading">Grupos de convidados</h2><p>Cada grupo compartilha um código de acesso ao convite.</p></div>
        {state.status === 'loaded' && !creating && <button type="button" className={styles.primary} disabled={savingGuestId !== null} onClick={() => { onError(''); setCreated(false); setCreating(true); }}><Plus size={16} aria-hidden="true" />Criar grupo</button>}
      </header>
      {created && <p role="status">Grupo criado. O código está disponível abaixo.</p>}
      {rsvpFeedback && <p role="status">{rsvpFeedback}</p>}
      {state.status === 'loading' && <p role="status">Carregando convidados…</p>}
      {state.status === 'error' && <div><p>Os grupos não estão disponíveis agora.</p><button type="button" className={styles.secondary} onClick={() => { onError(''); setState({ status: 'loading' }); setAttempt((value) => value + 1); }}>Tentar novamente</button></div>}
      {creating && <InviteGroupForm pending={saving || savingGuestId !== null} onSubmit={save} onError={onError} onCancel={() => { setCreating(false); onError(''); }} />}
      {state.status === 'loaded' && state.groups.length > 0 && <div className={styles.searchArea}>
        <label htmlFor="groups-search">Buscar convidados</label>
        <div className={styles.search}>
          <Search size={18} aria-hidden="true" />
          <input ref={searchInput} id="groups-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Grupo, pessoa ou código" />
          {query && <button className={styles.clearSearch} type="button" onClick={clearSearch} aria-label="Limpar busca"><X size={17} aria-hidden="true" /></button>}
        </div>
        <p className={styles.resultCount} role="status">{visibleGroups.length} de {state.groups.length} {state.groups.length === 1 ? 'grupo' : 'grupos'}</p>
      </div>}
      {state.status === 'loaded' && !state.groups.length && !creating && <div className={styles.empty}><Users size={28} strokeWidth={1.25} aria-hidden="true" /><h3>Sua lista começa aqui</h3><p>Crie um grupo para uma família, um casal ou uma pessoa.</p></div>}
      {state.status === 'loaded' && state.groups.length > 0 && !visibleGroups.length && <div className={styles.empty}><h3>Nenhum grupo encontrado</h3><p>Tente outro nome ou código de convite.</p><button type="button" className={styles.secondary} onClick={clearSearch}>Limpar busca</button></div>}
      {visibleGroups.length > 0 && <ul className={styles.list}>{visibleGroups.map((group) => <li className={styles.group} key={group.id}>
        <div className={styles.groupHeading}><h3>{group.groupName}</h3><InviteCode code={group.inviteCode} groupName={group.groupName} onError={onError} /></div>
        {group.notes && <p className={styles.notes}>{group.notes}</p>}
        <ul className={styles.people}>{group.guests.map((guest) => <AdminGuestRsvpRow key={guest.id} guest={guest} pending={savingGuestId === guest.id} disabled={saving || savingGuestId !== null} onSave={saveRsvp} />)}</ul>
      </li>)}</ul>}
    </section>
  );
}
