/**
 * Bounded Least-Recently-Used (LRU) cache with per-entry TTL expiration.
 * Uses Map insertion order and moves accessed keys to the most-recent position.
 * @see EFFICIENCY.md
 */

interface CacheRecord<T> {
  readonly value: T;
  readonly expiresAtMs: number;
}

export class LruTtlCache<T> {
  private readonly store = new Map<string, CacheRecord<T>>();
  private readonly maxEntries: number;
  private readonly ttlMs: number;
  private readonly now: () => number;

  /** Create a bounded LRU+TTL cache with an injectable clock for deterministic tests. */
  constructor(maxEntries: number, ttlMs: number, now: () => number = () => Date.now()) {
    this.maxEntries = Math.max(1, maxEntries);
    this.ttlMs = Math.max(1, ttlMs);
    this.now = now;
  }

  /** Return cached value if unexpired and promote it to most-recently-used. */
  get(key: string): T | undefined {
    const record = this.store.get(key);
    if (!record) {
      return undefined;
    }
    if (record.expiresAtMs <= this.now()) {
      this.store.delete(key);
      return undefined;
    }
    this.store.delete(key);
    this.store.set(key, record);
    return record.value;
  }

  /** Store value under key, evicting the least-recently-used entry when full. */
  set(key: string, value: T): void {
    if (this.store.has(key)) {
      this.store.delete(key);
    } else if (this.store.size >= this.maxEntries) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey);
      }
    }
    this.store.set(key, { value, expiresAtMs: this.now() + this.ttlMs });
  }

  /** Return current number of stored entries (for telemetry and tests). */
  size(): number {
    return this.store.size;
  }
}
