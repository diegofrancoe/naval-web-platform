# Cloud development and project continuity

Prepared on 2026-12-06.

## Branches

- Repository: `diegofrancoe/naval-web-platform`.
- Consolidated development branch: `sync/cloud-2026-12-06`.
- Existing default branch: `main`; unchanged by this synchronization.
- Original local working branch: `codex/security-hardening-20260926`; its files and checkout are preserved.

This branch integrates the published baseline and the preserved working version. Open its pull request to inspect the combined changes before promoting them. Pushing this branch is not a production release. Vercel auto-deployment is disabled specifically for this branch where a Vercel configuration exists.

## Open in the browser

Select `sync/cloud-2026-12-06` in GitHub, then Code → Codespaces → Create codespace on this branch. The checked-in dev container defines the runtime and forwarded port. No Codespace or Codex Cloud task is created automatically by these files.

Run `npm run dev -- --host 0.0.0.0`. Keep the forwarded port private. The Vite server previews the UI; it does not replace provider-side serverless functions or private backend configuration.

For Codex Cloud, select this repository and the same branch. Install dependencies with `npm ci` when a package lock exists. Commit and push important work: an uncommitted cloud workspace is not a durable backup.

## Verification

Suggested project checks:

```sh
npm test
npm run build
```

See `docs/continuity/sync-2026-12-06.md` for the exact source commits and the validation result recorded for this integration. Cloud container startup itself has not yet been exercised.

## Private settings and data

Use Codespaces secrets, the cloud environment secret store, or the provider's environment settings. Never commit real `.env` files, API keys, tokens, database files, customer exports, personal attachments or production state. Configure only the variable names required by `.env.example` and the project documentation.

Keep database exports and private documents in a separately verified private backup. Browser storage and local application state are not included in a Git push. Do not remove a local copy until source, private settings and application data have been independently checked.

Use fictional data for verification. Do not send real email/WhatsApp messages, invoke paid AI providers, reset databases or deploy merely to verify the repository.

The pre-synchronization operational README is preserved at [docs/continuity/operational-baseline-2026-12-06.md](docs/continuity/operational-baseline-2026-12-06.md). Its dated service-status statements are historical evidence, not a live provider check.
