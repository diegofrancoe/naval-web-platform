# Cloud development

Canonical repository: `diegofrancoe/naval-web-platform`.
Canonical working baseline: `main` after the consolidation PR is merged. The original `sync/cloud-2026-12-06` branch remains as integration history.

## Start a task

Open the repository in Codex Cloud or GitHub Codespaces and select the latest remote `main`. Read `AGENTS.md`, inspect pending work and create a task branch before editing. Selecting a repository in chat does not move local execution to the cloud; open an actual cloud environment.

The checked-in `.devcontainer/devcontainer.json` defines the Codespaces runtime. It does not create or start a Codespace automatically. Stop the Codespace when finished and commit/push important work.

Select `sync/cloud-2026-12-06` in GitHub, then Code → Codespaces → Create codespace on this branch. The checked-in dev container defines the runtime and forwarded port. No Codespace or Codex Cloud task is created automatically by these files.

Run `npm run dev -- --host 0.0.0.0`. Keep the forwarded port private. The Vite server previews the UI; it does not replace provider-side serverless functions or private backend configuration.

## Verification

Suggested project checks:

```sh
npm test
npm run build
```

See `docs/continuity/sync-2026-12-06.md` for the exact source commits and the validation result recorded for this integration. Cloud container startup itself has not yet been exercised.

The source checks recorded during consolidation passed to the extent described in the continuity record. A live Codespaces container and real provider integrations have not been exercised by this migration.

## Private settings and application data

Use `.env.example` and the existing project documentation for required variable names. Supply values through private environment settings. Never commit real environment files, database contents, credentials or customer exports.

Code, application data and configuration are separate. Restore private data into a separate directory first and copy only the required settings/data after review; an old backup must not overwrite the latest application source.

## Publishing

The owner chose to update GitHub while keeping current websites unchanged. `git.deploymentEnabled` is set to `false` for Vercel projects: automatic Git deployments are disabled for every branch. A future publication requires an explicit user instruction and a separate review of the target environment. This setting does not delete existing deployments.

## Continuity

- [Initial source synchronization](docs/continuity/sync-2026-12-06.md).
- [Cloud finalization](docs/continuity/cloud-finalization-2026-12-06.md).
