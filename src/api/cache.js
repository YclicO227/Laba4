const STORAGE_PREFIX = 'devhire:cache:';

export class RequestCache {
  constructor({ ttl = 60_000, storage = window.sessionStorage } = {}) {
    this.ttl = ttl;
    this.storage = storage;
    this.map = new Map();
  }

  static key(url, params = {}) {
    const sorted = Object.entries(params)
      .filter(([, val]) => val !== undefined && val !== '')
      .sort(([a], [b]) => a.localeCompare(b));
    return `${url}?${new URLSearchParams(sorted).toString()}`;
  }

  get(key) {
    let entry = this.map.get(key) ?? null;

    if (!entry && this.storage) {
      try {
        const raw = this.storage.getItem(STORAGE_PREFIX + key);
        entry = raw ? JSON.parse(raw) : null;
      } catch {
        entry = null;
      }
    }

    if (!entry) {
      return null;
    }

    if (Date.now() - entry.time > this.ttl) {
      this.delete(key);
      return null;
    }

    return entry.value;
  }

  set(key, value) {
    const entry = { value, time: Date.now() };
    this.map.set(key, entry);
    try {
      this.storage?.setItem(STORAGE_PREFIX + key, JSON.stringify(entry));
    } catch {
      // Ignore storage quota limits
    }
  }

  delete(key) {
    this.map.delete(key);
    try {
      this.storage?.removeItem(STORAGE_PREFIX + key);
    } catch {
      // Ignore storage errors
    }
  }

  clear() {
    this.map.clear();
    try {
      if (!this.storage) return;
      const keysToRemove = [];
      for (let i = 0; i < this.storage.length; i += 1) {
        const k = this.storage.key(i);
        if (k && k.startsWith(STORAGE_PREFIX)) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach((k) => this.storage.removeItem(k));
    } catch {
      // Ignore storage errors
    }
  }
}

export const requestCache = new RequestCache();
