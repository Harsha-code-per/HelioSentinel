import { describe, expect, it } from 'vitest';
import { LruTtlCache } from '../../../src/server/lib/cache.js';

describe('LruTtlCache behavior', () => {
  it('promotes accessed space-weather keys, evicts oldest, and expires past TTL', () => {
    let clockMs = 10_000;
    const bounded = new LruTtlCache<string>(2, 30_000, () => clockMs);
    bounded.set('swpc-g1', 'minor geomagnetic watch');
    bounded.set('swpc-r1', 'minor radio fade');
    expect(bounded.get('swpc-g1')).toBe('minor geomagnetic watch');
    bounded.set('swpc-s1', 'polar proton advisory');
    expect(bounded.get('swpc-r1')).toBeUndefined();
    expect(bounded.get('swpc-s1')).toBe('polar proton advisory');
    expect(bounded.size()).toBe(2);

    clockMs += 31_000;
    expect(bounded.get('swpc-g1')).toBeUndefined();
  });

  it('updates an existing bulletin hash in place without increasing count', () => {
    const cache = new LruTtlCache<number>(2, 5000);
    cache.set('hash-one', 10);
    expect(cache.get('hash-one')).toBe(10);
    cache.set('hash-two', 20);
    cache.set('hash-one', 15);
    expect(cache.size()).toBe(2);
    expect(cache.get('hash-one')).toBe(15);
  });
});
