---
name: FileConcat
description: Design system for a browser utility that prepares files for an assistant.
colors:
  background: "oklch(0.1888 0.0093 75.1)"
  surface: "oklch(0.2116 0.013 77.9)"
  inset: "oklch(0.1703 0.0111 80.4)"
  ink: "oklch(0.9417 0.016 82.8)"
  secondary-ink: "oklch(0.7375 0.0315 85.6)"
  muted-ink: "oklch(0.6162 0.0284 84.6)"
  primary: "oklch(0.7788 0.1214 150.5)"
  primary-ink: "oklch(0.2467 0.0358 157.4)"
  warning: "oklch(0.8067 0.109 82)"
  error-ink: "oklch(0.7 0.16 25)"
  border: "oklch(0.2723 0.0182 77.9)"
typography:
  display:
    fontFamily: "Space Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2rem, 3.5vw, 2.75rem)"
    fontWeight: 700
    lineHeight: 1.05
  prose:
    fontFamily: "Hanken Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "15.5px"
    fontWeight: 400
    lineHeight: 1.7
  mono:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.875rem"
    lineHeight: 1.6
  source-specimen:
    fontFamily: "Georgia, Times New Roman, serif"
rounded:
  control: "6px"
  input: "10px"
  chip: "8px"
  card: "14px"
  panel: "18px"
spacing:
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-ink}"
    rounded: "{rounded.control}"
    height: "36px"
    padding: "8px 16px"
  input:
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "36px"
    padding: "4px 12px"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
---

# FileConcat Design System

## Overview

FileConcat is a quiet, precise browser utility. The intake and workbench make the next action easy to find. Guides and research give readers a direct answer, then enough evidence to check it. Warm dark surfaces, clear typography and a restrained green accent connect the web and Clipper.

The web source of truth is [app.css](apps/web/src/styles/app.css) and the [Tailwind theme](apps/web/tailwind.config.js). Clipper has a separate dark palette with similar roles in its [side panel](apps/extension/entrypoints/sidepanel/index.html). The web app currently renders one dark theme.

## Colors

Use bright ink for decisions and headings, secondary ink for prose, and muted ink for readable labels and captions. The faint tier belongs to decorative marks. Keep units, version notes, section links, and known reading gaps legible on the surface behind them.

Green carries primary actions, focus, and success. Amber carries a useful warning or limit. Use text and an icon together when a state matters to the next step. The error text token is separate from the destructive fill.

## Typography

Space Grotesk identifies headings and the brand. Hanken Grotesk carries prose and controls. JetBrains Mono identifies code, paths, counts, and concise measured metadata. Use sentence case for actions, section links, and explanations. The converter source drawings can use Georgia to represent the typography of the input document.

Long prose uses the shared MDX elements, a measure up to 68 characters, and a line height of 1.7. Give an explanation a clear heading and let the first paragraph answer it. Preserve evidence, denominators, and version notes beside each result.

## Layout

Docs use a 720 px article column inside a 1040 px layout with 16 px / 24 px side gutters. Intake and results have their own task-focused layout.

Use article contents for long posts with stable heading IDs. Keep short pages linear. Place wide data in a locally scrolling region and keep the page itself within the viewport. Account for the sticky 52 px docs header when navigating to a heading.

## Elevation & Depth

Tonal differences and hairlines separate adjacent surfaces. Inset backgrounds identify inputs and code. Dialogs and sheets use a scrim to make the layer change visible. Match that visual layering with keyboard focus containment and restoration.

## Shapes

Use the Tailwind radius roles already assigned to controls, inputs, chips, cards, and panels. Give one border to a related group. Separate entries inside the group with alignment or a divider.

## Components

| Need                               | Default                                                                                                                                |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Action or link styled as an action | [Button](apps/web/src/components/ui/button.tsx), with a link child for navigation                                                      |
| Input and supporting label         | [Input](apps/web/src/components/ui/input.tsx) and [Label](apps/web/src/components/ui/label.tsx)                                        |
| Modal interaction                  | [Dialog](apps/web/src/components/ui/dialog.tsx) or [Sheet](apps/web/src/components/ui/sheet.tsx), with a visible title and close route |
| Site structure                     | One brand link, one primary destination or action, and a labelled navigation region                                                    |
| Reading assets                     | [Shared MDX elements](apps/web/src/components/mdx-components.tsx), figures, study tables, and captions                                 |
| Long pages                         | [Blog contents](apps/web/src/components/blog/contents.tsx) and [docs layout](apps/web/src/components/docs-layout.tsx)                  |
| Product flow                       | Shared file intake, processing, result, file list, and send-check components in [app](apps/web/src/components/app)                     |

## Task feedback

When designing export feedback, place failures near the action and name a recovery step. Announce successful copies. Keep selection, warnings and the actual output consistent. For modal panels, check focus on entry, dismissal and return. In Clipper, test the handoff to the web app with a long page title.

## Do's and Don'ts

- Give each view a clear main action or lookup question.
- Use a heading, spacing or a divider before introducing a second card.
- Keep the expected outcome, any required decision, and its control close together.
- Preserve semantic tables, link targets, visible focus, keyboard access and reduced motion.
- Test realistic long titles, file paths and specimen data at narrow and wide widths.
