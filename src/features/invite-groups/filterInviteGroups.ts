import { filterBySearch } from '../../lib/filterBySearch';
import type { InviteGroupResponse } from './inviteGroups.types';

export function filterInviteGroups(groups: InviteGroupResponse[], query: string): InviteGroupResponse[] {
  return filterBySearch(groups, query, (group) =>
    [group.groupName, group.inviteCode, ...group.guests.map((guest) => guest.name)].join(' '));
}
