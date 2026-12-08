import Fastify, { type FastifyInstance } from 'fastify';
import websocket from '@fastify/websocket';
import { WebSocket } from 'ws';
import { APP_VERSION, LIMITS } from '@localdrop/shared';
import { parseClientMessage, type ServerMessage } from '@localdrop/protocol';
import { PresenceFullError, PresenceRegistry } from './presence.js';

export interface BuildAppOptions {
  logger?: boolean;
  now?: () => number;
}

/**
 * Clientes que não são navegadores (scripts, testes) normalmente não enviam Origin.
 * Quando Origin existe, precisa ser do mesmo host da requisição.
 */
function isAllowedOrigin(origin: string | undefined, host: string | undefined): boolean {
  if (origin === undefined) return true;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function send(socket: WebSocket, message: ServerMessage): void {
  if (socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(message));
  }
}

export async function buildApp(options: BuildAppOptions = {}): Promise<FastifyInstance> {
  const now = options.now ?? Date.now;
  const app = Fastify({ logger: options.logger ?? true });
  const presence = new PresenceRegistry(LIMITS.maxConnections);
  const sockets = new Map<string, WebSocket>();
  let openConnections = 0;

  const broadcast = (message: ServerMessage, exceptId?: string): void => {
    for (const [id, socket] of sockets) {
      if (id !== exceptId) send(socket, message);
    }
  };

  const removePeer = (id: string, reason: string): void => {
    sockets.delete(id);
    if (presence.remove(id)) {
      app.log.info({ peerId: id, reason }, 'peer left');
      broadcast({ type: 'peer:left', id });
    }
  };

  await app.register(websocket, {
    options: { maxPayload: LIMITS.maxMessageBytes },
  });

  app.get('/health', async () => ({
    status: 'ok',
    version: APP_VERSION,
    peers: presence.size,
  }));

  app.get('/ws', { websocket: true }, (socket, request) => {
    if (!isAllowedOrigin(request.headers.origin, request.headers.host)) {
      socket.close(1008, 'origin_not_allowed');
      return;
    }
    if (openConnections >= LIMITS.maxConnections) {
      socket.close(1013, 'too_many_connections');
      return;
    }

    openConnections += 1;
    let peerId: string | null = null;

    socket.on('message', (data) => {
      const message = parseClientMessage(data.toString());
      if (!message) {
        send(socket, {
          type: 'error',
          code: 'invalid_message',
          message: 'Invalid or unsupported message',
        });
        return;
      }

      if (message.type === 'hello') {
        if (peerId !== null) {
          send(socket, {
            type: 'error',
            code: 'already_registered',
            message: 'Connection is already registered',
          });
          return;
        }
        try {
          const peer = presence.add(
            { name: message.name, deviceType: message.deviceType },
            now(),
          );
          peerId = peer.id;
          sockets.set(peer.id, socket);
          send(socket, { type: 'welcome', selfId: peer.id, peers: presence.list() });
          broadcast({ type: 'peer:joined', peer }, peer.id);
          app.log.info({ peerId: peer.id }, 'peer joined');
        } catch (error) {
          if (error instanceof PresenceFullError) {
            socket.close(1013, 'server_full');
            return;
          }
          throw error;
        }
        return;
      }

      // heartbeat
      if (peerId === null || !presence.touch(peerId, now())) {
        send(socket, {
          type: 'error',
          code: 'not_registered',
          message: 'Send a hello message before heartbeat',
        });
      }
    });

    socket.on('close', () => {
      openConnections -= 1;
      if (peerId !== null) removePeer(peerId, 'closed');
    });

    socket.on('error', (err) => {
      app.log.warn({ err }, 'socket error');
    });
  });

  const sweeper = setInterval(() => {
    for (const id of presence.expired(now(), LIMITS.peerTimeoutMs)) {
      sockets.get(id)?.close(1000, 'heartbeat_timeout');
      removePeer(id, 'timeout');
    }
  }, LIMITS.sweepIntervalMs);
  sweeper.unref();

  app.addHook('onClose', async () => {
    clearInterval(sweeper);
  });

  return app;
}