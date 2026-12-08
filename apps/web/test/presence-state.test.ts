import type { Peer } from '@localdrop/protocol';
import { describe, expect, it } from 'vitest';
import { applyServerMessage, initialPresenceState } from '../src/lib/presence-state';

const self: Peer = {
  id: '11111111-1111-4111-8111-111111111111',
  name: 'Notebook',
  deviceType: 'desktop',
  connectedAt: '2026-01-01T00:00:00.000Z',
};

const other: Peer = {
  id: '22222222-2222-4222-8222-222222222222',
  name: 'Celular',
  deviceType: 'mobile',
  connectedAt: '2026-01-01T00:00:01.000Z',
};

describe('applyServerMessage', () => {
  it('stores selfId and peers from welcome', () => {
    const state = applyServerMessage(initialPresenceState, {
      type: 'welcome',
      selfId: self.id,
      peers: [self, other],
    });
    expect(state.selfId).toBe(self.id);
    expect(state.peers.map((p) => p.name)).toEqual(['Notebook', 'Celular']);
  });

  it('appends a peer on peer:joined and ignores duplicates', () => {
    const base = applyServerMessage(initialPresenceState, {
      type: 'welcome',
      selfId: self.id,
      peers: [self],
    });
    const joined = applyServerMessage(base, { type: 'peer:joined', peer: other });
    const duplicated = applyServerMessage(joined, { type: 'peer:joined', peer: other });
    expect(joined.peers).toHaveLength(2);
    expect(duplicated.peers).toHaveLength(2);
  });

  it('removes a peer on peer:left', () => {
    const base = applyServerMessage(initialPresenceState, {
      type: 'welcome',
      selfId: self.id,
      peers: [self, other],
    });
    const state = applyServerMessage(base, { type: 'peer:left', id: other.id });
    expect(state.peers.map((p) => p.id)).toEqual([self.id]);
  });

  it('keeps the state unchanged on error', () => {
    const base = applyServerMessage(initialPresenceState, {
      type: 'welcome',
      selfId: self.id,
      peers: [self],
    });
    expect(applyServerMessage(base, { type: 'error', code: 'x', message: 'y' })).toBe(base);
  });
});
