# CLAUDE.md — GHStats

Cards SVG em pixel art para o README do perfil do GitHub (endpoints `/api/*`) e o site-laboratório. Uso e endpoints: `README.md`; documentação em `docs/`.

- `GHStats` é nome oficial: não renomear.
- Código: `api/` (endpoints serverless), `lib/`, `site/`, `public/`, `scripts/`, `tests/`. Testes: `npm test` (jest).
- Deploy na Vercel (`gh-stats-ruddy.vercel.app`); remoto `eltobsjr/GHStats`. Push dispara deploy: só com pedido explícito.
- `arquivos-locais/` é material local; a versão anterior está em `~/backups/GHStats-backup-v2`.
- Nunca gravar token do GitHub em arquivo versionado.
