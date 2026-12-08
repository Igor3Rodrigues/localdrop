# Changelog

All notable changes to this project are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.1.0] - 2026-12-08

## [0.1.0] - 2026-12-08

### Added

- Monorepo with pnpm workspaces (`apps/*` and `packages/*`).
- `@localdrop/server` with Fastify, the `/ws` WebSocket endpoint and `GET /health`.
- Presence registry with heartbeat timeout and periodic sweep.
- `@localdrop/protocol` with Zod schemas and `parseClientMessage`.
- `@localdrop/shared` with constants and device types.
- ESLint, Prettier and GitHub Actions CI.
- Manual WebSocket smoke test script.
