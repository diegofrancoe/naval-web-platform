# Repository working rules

Canonical repository: `diegofrancoe/naval-web-platform`.

- Develop in Codex Cloud or a browser-based GitHub Codespace. Do not clone, install dependencies, edit, build or run the project on the owner's Mac unless the current request explicitly authorizes local maintenance or recovery.
- A prompt does not change the execution environment. Check the active environment first; if only the owner's Mac is available for execution, explain how to open the task in the cloud instead of continuing locally.
- Read `CLOUD.md`, repository instructions and the current request. Verify the repository, selected branch, latest remote commit and pending changes before editing.
- Use the latest remote `main` as the normal starting point. Create a scoped task branch, preserve existing work and inspect differences before integrating another branch or repository.
- Follow the user's requested product scope and preserve unrelated work. Do not combine this application with another product merely because they share components or ancestry.
- Keep credentials, real `.env` files, database files, customer exports and private attachments out of Git. Use private environment settings and verified private backups. Browser-prefixed variables may contain only public configuration.
- Use fictional data and mocked providers for verification. Do not send real messages, reset databases, change live records or incur paid provider usage as a side effect of testing.
- Run the existing checks relevant to the change. Report failures and limits accurately; do not disable assertions or claim a check passed when it did not run.
- For work that includes saving changes to GitHub, commit and push the scoped changes to the task branch and create or update its pull request. Do not request repeated approval for those already authorized steps.
- Vercel automatic Git deployments are intentionally disabled. Do not re-enable them, publish, merge a release or change production settings unless the user explicitly authorizes that action.
- Do not start scheduled work, autonomous loops or additional agents without explicit authorization. Keep work limited to the current task.
- Do not delete a local copy solely because code was pushed: first verify the source history, ignored private settings and application data, and obtain the user's authorization for the exact cleanup scope.
