import { http } from '../api/http.js';
import { requestCache } from '../api/cache.js';

export class ItemService {
  constructor(client = http, cache = requestCache, resource = 'jobs') {
    this.client = client;
    this.cache = cache;
    this.resource = resource;
  }

  async getList(
    {
      q = '',
      workMode = '',
      level = '',
      sort = 'publishedAt',
      order = 'desc',
      page = 1,
      limit = 6,
    } = {},
    { signal } = {},
  ) {
    const params = {
      _page: page,
      _limit: limit,
      _sort: sort,
      _order: order,
    };
    if (q) params.q = q;
    if (workMode) params.workMode = workMode;
    if (level) params.level = level;

    const url = `/${this.resource}`;
    const cacheKey = this.cache.constructor.key(url, params);
    const cached = this.cache.get(cacheKey);
    if (cached) {
      return { ...cached, fromCache: true };
    }

    const response = await this.client.get(url, { params, signal });
    const totalHeader = response.headers['x-total-count'];
    const total = totalHeader !== undefined ? Number(totalHeader) : response.data.length;

    const payload = {
      items: response.data,
      total,
      page,
      limit,
    };
    this.cache.set(cacheKey, payload);
    return { ...payload, fromCache: false };
  }

  async getById(id) {
    const url = `/${this.resource}/${id}`;
    const params = { _expand: 'company', _embed: 'reviews' };
    const cacheKey = this.cache.constructor.key(url, params);
    const cached = this.cache.get(cacheKey);
    if (cached) {
      return cached;
    }

    const { data } = await this.client.get(url, { params });
    this.cache.set(cacheKey, data);
    return data;
  }

  async setLikes(id, likes) {
    const { data } = await this.client.patch(`/${this.resource}/${id}`, { likes });
    this.cache.clear();
    return data;
  }

  async createApplication(values) {
    const payload = {
      ...values,
      experienceYears: Number(values.experienceYears ?? 0),
      roleId: Number(values.roleId ?? 1),
      submittedAt: new Date().toISOString(),
    };
    const { data } = await this.client.post('/applications', payload);
    this.cache.clear();
    return data;
  }
}

export const itemService = new ItemService();
