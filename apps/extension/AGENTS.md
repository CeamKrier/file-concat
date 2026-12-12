# Browser extension

Read [README.md](README.md) before changing a site reader, extension messaging, the queue, or handoff to the web app. It documents the data flow, site-specific constraints, and how to load the extension locally.

- The extension is the `@fileconcat/extension` workspace. Run `pnpm --filter @fileconcat/extension test` and `pnpm --filter @fileconcat/extension check` for extension changes. Run `pnpm --filter @fileconcat/extension build` when changing entry points, manifest configuration, or packaged assets.
- Keep the batch queue in the background worker so it survives side-panel closure. The side panel reads queue state from `chrome.storage.local` and subscribes to `storage.onChanged`.
- Preserve the transfer contract with the web app. The site receives rendered clippings as files and appends them through its regular intake path. Trace both ends when changing messages, storage, or delivery.
- For changes to a site's reader, use that site's fixtures and tests. A real browser clipping check from an authorized session is separate evidence from fixtures.
