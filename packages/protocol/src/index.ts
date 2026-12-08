import { z } from 'zod';
import { DEVICE_TYPES, LIMITS } from '@localdrop/shared';

export const deviceTypeSchema = z.enum(DEVICE_TYPES);

export const peerSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  deviceType: deviceTypeSchema,
  connectedAt: z.string().datetime(),
});
export type Peer = z.infer<typeof peerSchema>;

const deviceNameSchema = z.string().trim().min(1).max(LIMITS.maxDeviceNameLength);

/** Mensagens enviadas pelo cliente ao servidor. */
export const clientMessageSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('hello'),
    name: deviceNameSchema,
    deviceType: deviceTypeSchema,
  }),
  z.object({ type: z.literal('heartbeat') }),
]);
export type ClientMessage = z.infer<typeof clientMessageSchema>;

/** Mensagens enviadas pelo servidor ao cliente. */
export const serverMessageSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('welcome'),
    selfId: z.string().uuid(),
    peers: z.array(peerSchema),
  }),
  z.object({
    type: z.literal('peer:joined'),
    peer: peerSchema,
  }),
  z.object({
    type: z.literal('peer:left'),
    id: z.string().uuid(),
  }),
  z.object({
    type: z.literal('error'),
    code: z.string(),
    message: z.string(),
  }),
]);
export type ServerMessage = z.infer<typeof serverMessageSchema>;

/**
 * Converte o texto recebido em uma mensagem válida do cliente.
 * Retorna null para JSON inválido ou mensagens fora do protocolo.
 */
export function parseClientMessage(raw: string): ClientMessage | null {
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return null;
  }
  const result = clientMessageSchema.safeParse(json);
  return result.success ? result.data : null;
}
