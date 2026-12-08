// Teste manual do WebSocket: conecta, registra um dispositivo e envia um heartbeat.
// Uso (com o servidor rodando): node scripts/smoke-ws.mjs
// Requer Node.js 22+ (WebSocket global).

const url = process.env.LOCALDROP_URL ?? 'ws://localhost:3000/ws';
const ws = new WebSocket(url);

ws.addEventListener('open', () => {
  console.log('[open]', url);
  ws.send(JSON.stringify({ type: 'hello', name: 'smoke-test', deviceType: 'desktop' }));
});

ws.addEventListener('message', (event) => {
  console.log('[recv]', event.data);
});

ws.addEventListener('error', (event) => {
  console.error('[error]', event.message ?? event);
});

ws.addEventListener('close', (event) => {
  console.log('[close]', event.code, event.reason);
});

setTimeout(() => ws.send(JSON.stringify({ type: 'heartbeat' })), 1000);
setTimeout(() => ws.close(1000, 'done'), 3000);
