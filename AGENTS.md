# FileConcat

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

## Local project context and workflows

- On this checkout, `.Codex/napkin.md` holds local working notes and `.claude/napkin.md` preserves prior learnings. Consult the relevant sections when they bear on the task. Use `pulse` for a project reading, `opportunity` for comparing export rates across segments, and `content` for writing or reviewing site content. Their local guides live under `.claude/skills/<name>/SKILL.md`.
