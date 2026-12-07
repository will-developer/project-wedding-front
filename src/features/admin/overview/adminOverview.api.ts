import { api } from '../../../lib/api';
import type { FamilyDetails, FamilyFilters, FamilyPage, OverviewData, OverviewReport } from './adminOverview.types';

function overviewUrl(eventId: string) {
  return `/api/admin/events/${encodeURIComponent(eventId)}/overview`;
}

export async function getOverview(eventId: string, signal: AbortSignal) {
  const { data } = await api.get<OverviewData>(overviewUrl(eventId), { signal });
  return data;
}

export async function getOverviewFamilies(eventId: string, filters: FamilyFilters, signal: AbortSignal) {
  const { data } = await api.get<FamilyPage>(`${overviewUrl(eventId)}/families`, { params: filters, signal });
  return data;
}

export async function getOverviewFamily(eventId: string, familyId: string, signal: AbortSignal) {
  const { data } = await api.get<FamilyDetails>(
    `${overviewUrl(eventId)}/families/${encodeURIComponent(familyId)}`, { signal },
  );
  return data;
}

export async function getOverviewReport(eventId: string, filters: Omit<FamilyFilters, 'page'>, signal: AbortSignal) {
  const { data } = await api.get<OverviewReport>(`${overviewUrl(eventId)}/report`, { params: filters, signal });
  return data;
}
