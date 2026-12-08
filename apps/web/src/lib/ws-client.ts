import { serverMessageSchema, type ServerMessage } from '@localdrop/protocol';
import { LIMITS, type DeviceType } from '@localdrop/shared';

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

export interface LocalDropClientHandlers {
  onStatus: (status: ConnectionStatus) => void;
  onMessage: (message: ServerMessage) => void;
}

/** Monta a URL do WebSocket a partir da origem atual da página. */
export function buildSocketUrl(location: Pick<Location, 'protocol' | 'host'>): string {
  const scheme = location.protocol === 'https:' ? 'wss' : 'ws';
  return `${scheme}://${location.host}/ws`;
}

function parseServerMessage(raw: unknown): ServerMessage | null {
  if (typeof raw !== 'string') return null;
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return null;
  }
  const result = serverMessageSchema.safeParse(json);
  return result.success ? result.data : null;
}

export class LocalDropClient {
  private readonly url: string;
  private readonly handlers: LocalDropClientHandlers;
  private socket: WebSocket | null = null;
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null;

  constructor(url: string, handlers: LocalDropClientHandlers) {
    this.url = url;
    this.handlers = handlers;
  }

  connect(name: string, deviceType: DeviceType): void {
    this.close();
    this.handlers.onStatus('connecting');

    const socket = new WebSocket(this.url);
    this.socket = socket;

    socket.addEventListener('open', () => {
      socket.send(JSON.stringify({ type: 'hello', name, deviceType }));
      this.handlers.onStatus('connected');
      this.heartbeatTimer = setInterval(() => {
        socket.send(JSON.stringify({ type: 'heartbeat' }));
      }, LIMITS.heartbeatIntervalMs);
    });

    socket.addEventListener('message', (event) => {
      const message = parseServerMessage(event.data);
      if (message) this.handlers.onMessage(message);
    });

    socket.addEventListener('error', () => {
      if (this.socket === socket) this.handlers.onStatus('error');
    });

    socket.addEventListener('close', () => {
      if (this.socket !== socket) return;
      this.stopHeartbeat();
      this.socket = null;
      this.handlers.onStatus('disconnected');
    });
  }

  close(): void {
    this.stopHeartbeat();
    const socket = this.socket;
    if (!socket) return;
    this.socket = null;
    socket.close(1000, 'client_disconnect');
    this.handlers.onStatus('disconnected');
  }

  private stopHeartbeat(): void {
    if (this.heartbeatTimer !== null) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }
}
