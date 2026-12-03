function normalizeSearch(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('pt-BR').trim();
}

export function filterBySearch<T>(items: T[], query: string, getSearchText: (item: T) => string): T[] {
  const terms = normalizeSearch(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return items;

  return items.filter((item) => {
    const text = normalizeSearch(getSearchText(item));
    return terms.every((term) => text.includes(term));
  });
}

export function describeSearchResults(count: number, total: number, singular: string, plural: string) {
  const quantity = count === total ? String(total) : `${count} de ${total}`;
  return `${quantity} ${total === 1 ? singular : plural}`;
}
