# Contributing

Thanks for your interest in LocalDrop.

## Setup

Follow the steps in [README.md](README.md#getting-started).

## Branches and commits

- Create branches from `main` with a prefix: `feat/`, `fix/`, `docs/` or `chore/`. Example: `feat/web-client`.
- Use [Conventional Commits](https://www.conventionalcommits.org/). Examples: `feat(server): add heartbeat timeout` and `fix(protocol): reject empty names`.

## Before opening a pull request

Run the same checks as the CI, in this order:

```bash
pnpm format:check
pnpm lint
pnpm build
pnpm typecheck
pnpm test
```

Use `pnpm format` to fix formatting issues.

## Pull requests

- Keep each pull request focused on one change.
- Describe what changed and how you tested it.
- Add an entry under `[Unreleased]` in [CHANGELOG.md](CHANGELOG.md).
