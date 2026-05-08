# SiteWalk Sentinel Frontend

Vite React TypeScript shell for the safety operations view.

## Commands

```bash
bun install
bun run dev
bun run test
bun run lint
bun run build
```

## Contracts

Backend OpenAPI is generated into `../docs/contracts/openapi.json`, then TypeScript
types are generated into `src/modules/api-client/openapi.d.ts`.

```bash
bun run contracts:lint
bun run contracts:generate
```
