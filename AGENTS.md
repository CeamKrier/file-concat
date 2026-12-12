# FileConcat

FileConcat (`fileconcat.com`) prepares files for use with LLMs. The web app (`apps/web`) processes local files in the browser, the published npm CLI (`packages/cli`) processes them on disk, and the browser extension (`apps/extension`) clips content to the web app. `packages/core` holds shared processing, output, source adapters, and model logic.

Use [CONTEXT.md](CONTEXT.md) for domain terms and [PRODUCT.md](PRODUCT.md) for product and writing decisions. Read the relevant package instructions before changing it, including when a Codex session starts at the root.

- [Web app](apps/web/AGENTS.md)
- [Browser extension](apps/extension/AGENTS.md)
- [CLI](packages/cli/AGENTS.md)
- [Shared core](packages/core/AGENTS.md)

## Working with the owner

1. **Start with the requested outcome.** Briefly state the deliverable, important constraint and first step. Match the user's language. Keep research, planning, review and implementation within the requested scope. Reassess the plan when the user steers. A question about a choice calls for an explanation and a check of the evidence.
2. **Check the premise.** Trace the closest working example, callers and tests. Compare earlier decisions with current behavior. For research or a costly uncertainty, use sources that can change the decision (matching version docs, primary sources or a small experiment). Explain what the evidence changes. For a proposed tool, show the task someone still cannot do today. Distinguish missing functionality from a discoverability gap.
3. **Resolve consequential choices.** Find a concrete input where two plausible interpretations produce different results. Use the request and applicable decisions first. If the outcome still needs the owner's preference, knowledge or authority, ask a focused question with the tradeoff and your recommendation. Wait on dependent code, tests, mockups and specs. Continue independent work. Turn the answer into an acceptance example and recheck affected choices. Handle routine, reversible details yourself.
4. **Work in reviewable steps.** Keep one active outcome with a scope, dependencies and acceptance check. Test the riskiest assumption early. Share the first useful result while feedback can still change the direction. When delegation is authorized, give each worker a bounded question, separate write scope and evidence to return. The main session owns decisions, sequencing and synthesis.
5. **Verify the user outcome.** Exercise the affected path. For example, check the actual exported bundle against the selection and warnings. Trace shared changes through the affected web, CLI or Clipper consumers. Report evidence, remaining assumptions and user impact. Mark missing evidence as unverified and name the missing check.

For UI design, use the Impeccable skill (fallback [local guide](.claude/skills/impeccable/SKILL.md)), read [DESIGN.md](DESIGN.md) and map existing components and states before proposing new ones. Show how open alternatives change the interaction. For implementation, check the real flow at narrow and wide widths, in both themes, with keyboard navigation and relevant failure states. A design hook cannot verify the interaction.

## Continuity and workflow feedback

- For multi-step work or handoff, update the existing local plan or use `docs/plans/<topic>.md`. Keep one record with the goal, scope, active step, acceptance example, decisions with stable IDs and sources, last verified result and next action. Park side findings with impact and a reason to revisit. On resume, check it against the working tree and latest request.
- At the start of related work, check the relevant topic in `docs/workflow-feedback.md` if present. Keep routine tasks lightweight.
- Treat `feedback: ...` and ordinary corrections about the workflow alike. Address the current impact immediately. In the same turn, update `docs/workflow-feedback.md` under the relevant topic with the observation, source, impact, status and next check. Label suspected causes. Merge follow-ups, link recurrences and carry open IDs into the relevant plan. Revisit at the next related task and close with outcome evidence. Turn costly or recurring lessons into a focused rule or check.
- Keep these records local and free of secrets. Respect read-only scope, including for notes. In that case carry the handoff in the reply when the requested format permits.

## Development and verification

- Use pnpm and the version pinned in `package.json`. CI uses Node 22. Run workspace tasks through the root Nx scripts where available: `pnpm dev`, `pnpm check`, `pnpm lint`, `pnpm test`, `pnpm build` (web), and `pnpm build:all`.
- For a targeted core test, run `pnpm vitest run <file>` from `packages/core`. The CLI test target builds `dist/index.js` before exercising the published entry point. Keep the shared core target named `check` so Nx includes it in `pnpm check`.
- Use the intentional CRLF setting in `.prettierrc` when formatting touched files. Limit formatting to the files being changed.
- `@fileconcat/core` resolves to source through the root TypeScript alias and the web Vite alias. Shared changes reach the consumers without a separate core build in development.
- `.github/workflows/ci.yml` runs typecheck, lint, tests and the web build on branch pushes to `development`, `master` and `dependabot/**`. The push check attaches to the commit on a PR. Preserve the workflow's `!cancelled()` guards so independent failures are reported, and see its header for when to add a fork PR trigger.
- Follow the Conventional Commit types in `scripts/verify-commit.mjs`. Stage only the intended files by path, keeping pre-existing work and unrelated generated changes out of the commit.

## Keeping heavy code out of the SSR worker

Vite can inline dynamic imports into the SSR build. For heavy client-only dependencies, guard with `if (import.meta.env.SSR) return …` before the import so the SSR build can eliminate that branch. Follow the pattern in `tokens.ts` / `tokens-client.ts`, `prepare-batch.ts` / `prepare-batch-client.ts`, and the client extraction modules behind `apps/web/src/lib/parsers.ts`.

The web `postbuild` runs `apps/web/scripts/check-worker-size.ts`. It prunes unreferenced SSR assets emitted by Vite and enforces a 1 MiB gzip budget. Read the script before changing its checks. Run the web build for changes to the worker's import graph or to heavy client dependencies.

## Web build side effects

- `prebuild` regenerates tracked `apps/web/public/sitemap.xml`, `apps/web/public/llms.txt`, `apps/web/public/llms-full.txt` and `apps/web/src/data/models.json`. Keep those outputs out of commits. For a change that should appear in the generated output, verify the relevant entry and leave the generated diff uncommitted.
- `apps/web/scripts/check-vendor-caps.ts` compares the evidence in `apps/web/src/data/vendor-caps.json` with the current vendor pages during `prebuild`. Missing quotes on reachable pages with the expected title fail the build. For a `DRIFT` line, read the vendor page, update the claims listed in `used_by`, and refresh the quote and `checked` date. An unreachable page produces a warning.
- `apps/web/scripts/build-notices.ts` runs after the worker size check. It combines the client npm licence inventory with `apps/web/licenses/` to build `dist/client/third-party-notices.txt`, linked from `/licenses`. Add a notices file and `WASM_NOTICES` entry for a new wasm reader. GPL/AGPL npm packages in the client and wasm assets without notices fail the build.

## Reader upgrades need the real corpus

`packages/cli/tests/probes.test.ts` exercises the synthetic probes and the vendored-liteparse patch page through the web readers. For intended extraction changes, run `pnpm vitest run probes -u` from `packages/cli` and inspect the snapshot diff.

Reader upgrades also require a real-corpus comparison because synthetic fixtures can miss losses in actual documents. Record the comparison in the commit body. The rule covers SheetJS, fflate and the other readers listed in `.github/dependabot.yml`. Add new readers to its ignore list so upgrades get the corpus check.

## Local project context and workflows

- This is a public repository. Keep credentials, internal planning, analytics, measurement inputs, and session notes local according to `.gitignore`. The `docs/` tree, including ADRs and benchmark records, is local to the checkout. When available, read the relevant records and use the public code and guidance as the portable foundation.
- For deploys from `development` to `master`, use the repository's release workflow. See the release skill under `.agents/skills/` or its legacy entry point under `.claude/skills/release/`. The owner merges the release PR.
- On this checkout, `.Codex/napkin.md` holds local working notes and `.claude/napkin.md` preserves prior learnings. Consult the relevant sections when they bear on the task. Use `pulse` for a project reading, `opportunity` for comparing export rates across segments, and `content` for writing or reviewing site content. Their local guides live under `.claude/skills/<name>/SKILL.md`.
- For material product, technical, commercial, or customer-experience decisions, consult `.synth/process/development.md` and relevant `.synth/context/` files when they exist. Use the selected `synth-*` advisory lenses as evidence. The primary agent owns the decision and implementation. Apply the usual session permissions to delegation and external tools.
