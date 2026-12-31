# Optional MiniMax Code backend: qualification contract

Codexify's existing Codex integration is retained. MiniMax Code is a separate
coding harness, not a replacement for `codexMcp.cliPath`; that setting is used
for Codex MCP discovery, not general inference routing.

## First checkpoint: local inventory

A local owner can inspect a selected npm installation without invoking a model,
starting a CLI process, reading provider credentials, or changing the service:

```sh
node scripts/minimax-backend-preflight.mjs /absolute/path/to/mcode
node --test scripts/test-minimax-backend-preflight.mjs
```

The inventory returns `installed_unqualified` only when the selected entry
resolves to the declared `@minimax-ai/code` CLI entrypoint. This is metadata,
not a trust attestation or proof that the executable, native libraries, model
provider, or account are usable. `executable` intentionally remains false.
An unavailable installation produces a nonzero exit and a content-free reason.
There is no network request, server registration, inference, or automatic
fallback.

## Integration boundary

The existing project binding, authorization, and task receipt remain the
authority. The backend choice is separate from the task identity and model
choice. A MiniMax backend must not implicitly gain access to the server's
workspace, credentials, or browser.

Before an execution capability is exposed, establish a local owner-reviewed
task scope, an isolated workspace, a separately configured provider, a visible
maximum budget and an explicit per-task admission decision. Preserve existing
permissions and stops; never silently substitute a backend, model, or provider.
The first supported task should be an ordinary non-sensitive synthetic
read-only check with a bounded receipt, not repository-wide agent execution.

## Qualification gates

1. Verify the exact local CLI version, native runtime, and non-secret provider
   profile identity. Do not copy keys or assume a desktop profile is inherited.
2. Establish and review the local task boundary and cancellation semantics.
   Verify that omitted or stale approval fails closed and resubmission does not
   create duplicated work.
3. With separate consent for any provider request and its budget, qualify one
   harmless synthetic task. Check result, usage accounting, receipt and cleanup.
4. Only after review consider an optional connector-facing status and receipt
   surface. Keep the Codex integration unchanged and retain a rollback path.
   Do not expose an arbitrary shell, open-ended prompt relay, or unrestricted
   worker spawning through the connector.

This document does not enable MiniMax execution or authorize future live
requests. Serving configurations and existing tool catalogues remain unchanged.
