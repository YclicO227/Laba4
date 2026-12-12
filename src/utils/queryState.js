export const DEFAULTS = {
  q: '',
  workMode: '',
  level: '',
  sort: 'publishedAt:desc',
  page: 1,
  limit: 6,
};

export function parseSortPair(sortPair = DEFAULTS.sort) {
  const [field, dir] = String(sortPair).split(':');
  return {
    sort: field || 'publishedAt',
    order: dir === 'asc' ? 'asc' : 'desc',
  };
}

export function readState() {
  const params = new URLSearchParams(window.location.search);
  const rawPage = Number(params.get('page') ?? DEFAULTS.page);
  const rawLimit = Number(params.get('limit') ?? DEFAULTS.limit);

  return {
    q: params.get('q') ?? DEFAULTS.q,
    workMode: params.get('workMode') ?? DEFAULTS.workMode,
    level: params.get('level') ?? DEFAULTS.level,
    sort: params.get('sort') ?? DEFAULTS.sort,
    page: Number.isFinite(rawPage) && rawPage >= 1 ? rawPage : DEFAULTS.page,
    limit: Number.isFinite(rawLimit) && rawLimit >= 1 ? rawLimit : DEFAULTS.limit,
  };
}

export function writeState(state, { replace = false } = {}) {
  const params = new URLSearchParams();
  Object.entries(state).forEach(([key, value]) => {
    if (value !== '' && value !== undefined && value !== DEFAULTS[key]) {
      params.set(key, String(value));
    }
  });

  const query = params.toString();
  const hash = window.location.hash || '';
  const url = `${window.location.pathname}${query ? `?${query}` : ''}${hash}`;

  if (replace) {
    window.history.replaceState(state, '', url);
  } else {
    window.history.pushState(state, '', url);
  }
}
