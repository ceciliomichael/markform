# Markform

**Write ideas. Render clarity.**

A local-first Markdown editor with a live Softsurface UI diagram preview. Create diagrams manually or copy the AI instructions into an external agent and paste its generated Markdown.

## Run locally

```sh
pnpm install
pnpm dev
```

Open http://localhost:3000. The editor uses the native numbered Softsurface Textarea, with browser undo/redo, find and replace, and automatic indentation. The searchable library includes 33 presets across nine diagram and fifteen chart families. Each rendered diagram has its own native zoom, pan, expand and image-copy controls.

Documents and the selected theme are stored in the current browser. Download Markdown to keep a portable copy. No account or AI API is required. External Markdown media can initiate browser network requests.

## Agent resources

- `/llms.txt`: concise agent entry point
- `/llms-full.txt`: full syntax guide and examples
- `/docs`: searchable documentation with grouped navigation, live examples, and dedicated topic pages for nine diagram families and fifteen chart families

## Verify

```sh
pnpm lint
pnpm exec tsc --noEmit
pnpm build
```

Softsurface components are copied into `src/components/ui` using the source-copy CLI (current registry release: 0.1.20). The native Diagram viewer provides full-viewport expansion and free panning. The overlay manager is mounted once at the application root. Native scrollbars remain available for touch and forced-colors modes.
