import { describe, expect, it } from 'vitest';
import { buildSocketUrl } from '../src/lib/ws-client';

describe('buildSocketUrl', () => {
  it('uses ws:// for http pages', () => {
    expect(buildSocketUrl({ protocol: 'http:', host: 'localhost:5173' })).toBe(
      'ws://localhost:5173/ws',
    );
  });

  it('uses wss:// for https pages', () => {
    expect(buildSocketUrl({ protocol: 'https:', host: 'localdrop.example' })).toBe(
      'wss://localdrop.example/ws',
    );
  });
});
