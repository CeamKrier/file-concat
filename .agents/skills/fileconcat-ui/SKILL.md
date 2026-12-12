---
name: fileconcat-ui
description: Plan, implement or review a FileConcat web or Clipper user flow, layout, interaction or accessibility change. Use for UI and UX work, including visual reviews. Respect planning-only and read-only requests.
---

# FileConcat UI

## Pick one outcome

Read the package guide, [PRODUCT.md](../../../PRODUCT.md) and [DESIGN.md](../../../DESIGN.md). Trace the actual route, components, states and closest shared control. Describe one user goal with an input, action and observable result. Capture the current state when comparing designs. Use synthetic inputs and keep screenshots, traces and reports outside Git.

Use Impeccable ([local fallback](../../../.claude/skills/impeccable/SKILL.md)) with those guides. Use `shape` for an open interaction decision, `critique` on a rendered view or `audit` for a targeted risk. Pick only the pass that helps. If a choice changes what users can do, show it with the same example in each option and resolve it before building.

## Make the change easy to inspect

Keep one flow per diff. Reuse tokens and components. Show the primary action, information needed to decide and recovery from the most likely failure. Include empty, pending, success and error states where relevant. In a plan, name the affected controls and give a concrete acceptance check. Stop there for planning requests.

## Check the result

- Run the affected flow locally. Compare the same state at narrow and wide widths in the shipped theme. For Clipper, use a real extension side panel and check receipt in the web app.
- Use Playwright for interactions or Chrome DevTools for the accessibility tree, console and Lighthouse. Check Tab order, visible focus, activation, dismissal and focus return where applicable. Inspect contrast, zoom, long content, overflow and motion as relevant. Exercise recovery. Review screenshots visually.
- For web intake or export, start `pnpm dev` and run `node apps/web/scripts/verify-ui.mjs http://127.0.0.1:5173/` from the root with the actual port. It uses cached Chromium (or set `PLAYWRIGHT_CHROMIUM`), reaches controls with Tab and activates them with Enter, checks two files in the download and prints the screenshot directory. Inspect the sequence and focus visibility separately. For another route use `node apps/web/scripts/shot.mjs --url http://127.0.0.1:5173/docs --width 390 --height 844 --out /tmp/fc-docs.png` or a browser tool.
- Verify what leaves the app against the selection, masking and warnings when those change. Report the observed result, evidence location, unresolved risks and skipped checks. Separate simulated viewports from real device evidence.
