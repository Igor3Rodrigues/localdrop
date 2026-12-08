import { randomUUID } from 'node:crypto';
import type { DeviceType } from '@localdrop/shared';
import type { Peer } from '@localdrop/protocol';

export class PresenceFullError extends Error {
  constructor() {
    super('presence registry is full');
    this.name = 'PresenceFullError';
  }
}

interface Entry {
  peer: Peer;
  lastSeen: number;
}

/** Registro em memória dos dispositivos conectados. */
export class PresenceRegistry {
  private readonly entries = new Map<string, Entry>();
  private readonly capacity: number;

  constructor(capacity: number) {
    this.capacity = capacity;
  }

  get size(): number {
    return this.entries.size;
  }

  add(input: { name: string; deviceType: DeviceType }, now: number): Peer {
    if (this.entries.size >= this.capacity) {
      throw new PresenceFullError();
    }
    const peer: Peer = {
      id: randomUUID(),
      name: input.name,
      deviceType: input.deviceType,
      connectedAt: new Date(now).toISOString(),
    };
    this.entries.set(peer.id, { peer, lastSeen: now });
    return peer;
  }

  remove(id: string): Peer | undefined {
    const entry = this.entries.get(id);
    if (!entry) return undefined;
    this.entries.delete(id);
    return entry.peer;
  }

  touch(id: string, now: number): boolean {
    const entry = this.entries.get(id);
    if (!entry) return false;
    entry.lastSeen = now;
    return true;
  }

  list(): Peer[] {
    return [...this.entries.values()].map((entry) => entry.peer);
  }

  /** Retorna os ids cujo último heartbeat excede o tempo limite. */
  expired(now: number, timeoutMs: number): string[] {
    const ids: string[] = [];
    for (const [id, entry] of this.entries) {
      if (now - entry.lastSeen > timeoutMs) ids.push(id);
    }
    return ids;
  }
}
