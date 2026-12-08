# LocalDrop

Share locally. Connect instantly.

O LocalDrop compartilha arquivos entre dispositivos na mesma rede local, sem contas nem serviços em nuvem.

> Status: v0.1.0 (fundação). O servidor gerencia a presença dos dispositivos por WebSocket. O cliente web e a transferência de arquivos ainda não foram implementados.

## Requisitos

- Node.js 22 ou superior (veja `.nvmrc`)
- pnpm 9.7.0 (declarado em `packageManager`; ative com `corepack enable`)

## Primeiros passos

```bash
pnpm install
pnpm build
pnpm --filter @localdrop/server dev
```

Rode `pnpm build` antes de `typecheck` e `test`. Os pacotes do workspace se resolvem pelas pastas `dist` compiladas.

## Endpoints do servidor

- `GET /health` retorna `status`, `version` e a quantidade de `peers` conectados.
- `GET /ws` faz o upgrade da conexão para WebSocket.

## Protocolo WebSocket

Mensagens do cliente:

- `hello` com `name` (de 1 a 64 caracteres) e `deviceType` (`desktop`, `mobile`, `tablet` ou `unknown`). Registra o dispositivo.
- `heartbeat`. Mantém o dispositivo presente. Exige um `hello` anterior.

Mensagens do servidor:

- `welcome` com `selfId` e a lista atual de `peers`.
- `peer:joined` com o novo `peer`.
- `peer:left` com o `id` do peer que saiu.
- `error` com `code` e `message`.

Limites: 4 KiB por mensagem, 50 conexões simultâneas e remoção de dispositivos sem heartbeat por 30 segundos.

## Configuração

- `LOCALDROP_HOST` (padrão `0.0.0.0`)
- `LOCALDROP_PORT` (padrão `3000`)

## Scripts

- `pnpm build`, `pnpm typecheck`, `pnpm test`, `pnpm lint` e `pnpm format:check`
- `node scripts/smoke-ws.mjs` faz um teste manual do WebSocket com o servidor em execução.

## Segurança

O servidor ainda não tem autenticação nem criptografia. A verificação de `Origin` bloqueia páginas de outros sites. Use o LocalDrop apenas em redes confiáveis. Veja [SECURITY.md](SECURITY.md).

## Documentação

- English: [README.md](README.md)
- Contribuição: [CONTRIBUTING.md](CONTRIBUTING.md)
- Changelog: [CHANGELOG.md](CHANGELOG.md)

## Licença

MIT. Veja [LICENSE](LICENSE).
