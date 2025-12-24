// Simple in-memory TTL cache
class TTLCache {
  constructor() {
    this._store = new Map();
  }

  set(key, value, ttl = 60) {
    const expires = Date.now() + ttl * 1000;
    this._store.set(key, { value, expires });
  }

  get(key) {
    const item = this._store.get(key);
    if (!item) return null;
    if (Date.now() > item.expires) {
      this._store.delete(key);
      return null;
    }
    return item.value;
  }
}

module.exports = TTLCache;
