# Design

The product is Markform, displayed as `markform.` in the wordmark with the attribution "Powered by Softsurface UI". Its tagline is "Write ideas. Render clarity." Keep the existing neutral workflow icon and compact visual identity.

Use Softsurface UI components and shared tokens for controls, dialogs, Markdown and native diagrams. Keep app-specific layout in CSS Modules, with shared values in globals.css. The desktop studio is a full-height two-panel source/preview workspace using Softsurface's native Resizable components rather than a custom divider. Mobile uses an Editor/Preview switch in a bottom action bar. Light mode is the default, with near-black dark mode supported through the shared theme tokens.

Keep the interface compact, neutral and uncluttered. The Markdown editor uses Softsurface Textarea with built-in logical line numbers, monospace text and native scrolling. Do not replace it with CodeMirror. Use the diagram component's existing zoom, pan, image copy, expansion and source controls. Expanded diagrams and charts must use a full-viewport dialog with a fixed toolbar and a canvas that fills the remaining space. Open at fit-to-view scale and allow independent zooming and panning without changing the inline preview zoom. Suppress pointer-triggered focus outlines application-wide, including when Shift or another modifier is pressed after clicking. Preserve keyboard focus indicators, field shadows and forced-colors accessibility.

Use a single root-mounted Softsurface OverlayScrollbars manager for hover-only, layout-neutral scroll thumbs on supported fine-pointer devices. Preserve native scrolling and drag behavior, rounded clipping, the numbered Textarea gutter inset, and native fallbacks for touch and forced colors. Do not add per-component scrollbar implementations or reserved scrollbar gaps.

The studio preview enables Softsurface Markdown's native `preserveWhitespace` mode to preserve ordinary source line breaks, proportional blank-line spacing across block types, and explicit blockquote depth. Keep the stored and downloaded Markdown unchanged. Do not reintroduce local renderer or spacing overrides for this behavior. Documentation continues to use standard Markdown rendering.

Documentation follows the Softsurface docs reference: sticky header, collapsible grouped sidebar, dedicated article routes, live previews and copyable code, on-page contents, previous/next links, keyboard-accessible search, and a responsive mobile navigation dialog. Keep diagrams and charts in separate categories. Preserve the full text AI guide independently of the article layout.

The expanded diagram canvas supports unrestricted position-based panning even at fit scale, with mouse drag, Space-drag, touch drag, wheel panning and cursor-centered Control/Command-wheel zoom. Fit and reset recenter the view. Space and modifier-only keystrokes must not switch pointer interaction into keyboard-focus mode.

The example library groups diagram and chart presets separately and supports filtering by name, family or description. AI instructions are a first-class action: copy a portable syntax reference directly with the Copy AI instructions button, use any external AI agent, and paste the generated Markdown into the editor. No account or integrated AI API is needed for the initial release.
