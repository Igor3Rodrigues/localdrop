import { describe, expect, it } from 'vitest';
import { PresenceFullError, PresenceRegistry } from '../src/presence.js';

describe('PresenceRegistry', () => {
  it('adds peers with unique ids and lists them', () => {
    const registry = new PresenceRegistry(10);
    const a = registry.add({ name: 'Notebook', deviceType: 'desktop' }, 0);
    const b = registry.add({ name: 'Celular', deviceType: 'mobile' }, 0);

    expect(a.id).not.toBe(b.id);
    expect(registry.size).toBe(2);
    expect(registry.list().map((p) => p.name)).toEqual(['Notebook', 'Celular']);
  });

  it('removes peers and returns them', () => {
    const registry = new PresenceRegistry(10);
    const peer = registry.add({ name: 'Tablet', deviceType: 'tablet' }, 0);

    expect(registry.remove(peer.id)?.name).toBe('Tablet');
    expect(registry.remove(peer.id)).toBeUndefined();
    expect(registry.size).toBe(0);
  });

  it('rejects new peers when capacity is reached', () => {
    const registry = new PresenceRegistry(1);
    registry.add({ name: 'A', deviceType: 'desktop' }, 0);

    expect(() => registry.add({ name: 'B', deviceType: 'desktop' }, 0)).toThrow(
      PresenceFullError,
    );
  });

  it('reports only peers whose heartbeat is older than the timeout', () => {
    const registry = new PresenceRegistry(10);
    const stale = registry.add({ name: 'Stale', deviceType: 'mobile' }, 0);
    const fresh = registry.add({ name: 'Fresh', deviceType: 'mobile' }, 0);

    registry.touch(fresh.id, 25_000);

    expect(registry.expired(31_000, 30_000)).toEqual([stale.id]);
  });

  it('touch returns false for unknown ids', () => {
    const registry = new PresenceRegistry(10);
    expect(registry.touch('00000000-0000-4000-8000-000000000000', 0)).toBe(false);
  });
});