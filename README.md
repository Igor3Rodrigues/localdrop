# LocalDrop

Share locally. Connect instantly.

LocalDrop shares files between devices on the same local network, without accounts or cloud services.

> Status: v0.1.0 (foundation). The server handles device presence over WebSocket. The web client and file transfer are not implemented yet.

## Requirements

- Node.js 22 or later (see `.nvmrc`)
- pnpm 9.7.0 (declared in `packageManager`; enable with `corepack enable`)

## Getting started

```bash
pnpm install
pnpm build
pnpm --filter @localdrop/server dev
```

Run `pnpm build` before `typecheck` and `test`. Workspace packages resolve each other through their compiled `dist` folders.

## Server endpoints

- `GET /health` returns `status`, `version` and the number of connected `peers`.
- `GET /ws` upgrades the connection to WebSocket.

## WebSocket protocol

Client messages:

- `hello` with `name` (1 to 64 characters) and `deviceType` (`desktop`, `mobile`, `tablet` or `unknown`). Registers the device.
- `heartbeat`. Keeps the device present. Requires a prior `hello`.

Server messages:

- `welcome` with `selfId` and the current `peers`.
- `peer:joined` with the new `peer`.
- `peer:left` with the `id` of the peer that left.
- `error` with `code` and `message`.

Limits: 4 KiB per message, 50 simultaneous connections, and removal of devices that send no heartbeat for 30 seconds.

## Configuration

- `LOCALDROP_HOST` (default `0.0.0.0`)
- `LOCALDROP_PORT` (default `3000`)

## Scripts

- `pnpm build`, `pnpm typecheck`, `pnpm test`, `pnpm lint` and `pnpm format:check`
- `node scripts/smoke-ws.mjs` runs a manual WebSocket check against a running server.

## Security

The server has no authentication or encryption yet. The `Origin` check blocks pages from other websites. Use LocalDrop only on trusted networks. See [SECURITY.md](SECURITY.md).

## Documentation

- Português: [README.pt-BR.md](README.pt-BR.md)
- Contributing: [CONTRIBUTING.md](CONTRIBUTING.md)
- Changelog: [CHANGELOG.md](CHANGELOG.md)

## License

MIT. See [LICENSE](LICENSE).
