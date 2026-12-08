import { describe, expect, it } from 'vitest';
import { parseClientMessage } from '@localdrop/protocol';

describe('parseClientMessage', () => {
  it('accepts a valid hello message', () => {
    const message = parseClientMessage(
      JSON.stringify({ type: 'hello', name: 'Notebook', deviceType: 'desktop' }),
    );
    expect(message).toEqual({ type: 'hello', name: 'Notebook', deviceType: 'desktop' });
  });

  it('accepts a heartbeat message', () => {
    expect(parseClientMessage(JSON.stringify({ type: 'heartbeat' }))).toEqual({
      type: 'heartbeat',
    });
  });

  it('rejects invalid JSON', () => {
    expect(parseClientMessage('{not json')).toBeNull();
  });

  it('rejects an empty device name', () => {
    expect(
      parseClientMessage(JSON.stringify({ type: 'hello', name: '   ', deviceType: 'desktop' })),
    ).toBeNull();
  });

  it('rejects an unknown device type', () => {
    expect(
      parseClientMessage(JSON.stringify({ type: 'hello', name: 'X', deviceType: 'toaster' })),
    ).toBeNull();
  });

  it('rejects unknown message types', () => {
    expect(parseClientMessage(JSON.stringify({ type: 'shell', cmd: 'rm' }))).toBeNull();
  });
});
