export const APP_NAME = 'LocalDrop' as const;
export const APP_VERSION = '0.1.0' as const;

export const DEFAULT_PORT = 3000;

export const DEVICE_TYPES = ['desktop', 'mobile', 'tablet', 'unknown'] as const;
export type DeviceType = (typeof DEVICE_TYPES)[number];

export const LIMITS = {
  /** Tamanho máximo de uma mensagem WebSocket, em bytes. */
  maxMessageBytes: 4096,
  /** Conexões WebSocket simultâneas aceitas pelo servidor. */
  maxConnections: 50,
  maxDeviceNameLength: 64,
  /** Intervalo sugerido de heartbeat para os clientes. */
  heartbeatIntervalMs: 10_000,
  /** Tempo sem heartbeat até o dispositivo ser removido. */
  peerTimeoutMs: 30_000,
  /** Intervalo da varredura de dispositivos expirados. */
  sweepIntervalMs: 5_000,
} as const;
