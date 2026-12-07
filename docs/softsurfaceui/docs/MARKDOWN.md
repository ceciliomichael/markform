# Markdown

SoftSurfaceUI Markdown is copied into your React TypeScript project by the existing CLI. It is not a separate UI package. The code and CSS Modules belong to your project, and the renderer uses the same tokens and components as the rest of SoftSurfaceUI.

## Install

After a CLI release containing Markdown is available:

```sh
npx softsurface-ui init
npx softsurface-ui add markdown
```

Run the dependency commands printed by the CLI, using your project's package manager. It does not modify your package.json. Existing consumers can review `diff markdown` and use `update markdown`. Source copies include the necessary shared components and relative imports. Import `styles/globals.css` once.

```tsx
import { Markdown } from "./components/ui/components/markdown/Markdown";

export function Example() {
  return <Markdown content={"# Getting started\n\n**SoftSurfaceUI** renders Markdown."} />;
}
```

For a standalone code surface, install `code-block` and import `CodeBlock` from `./components/ui/components/markdown/code/CodeBlock`. The CLI prints only the external dependencies required by the selected source closure. Markdown parsing uses react-markdown, remark-gfm, remark-directive and remark-math; code uses Shiki with separately imported language/theme modules, and math uses KaTeX directly. Diagrams use the native SoftSurface Diagram source with no external diagram engine. Code highlighting and math load asynchronously on demand.

## Renderer API

| Prop | Default and purpose |
| --- | --- |
| content | Required source string |
| size | md; sm / md / lg reading scale |
| variant | default; compact reduces spacing |
| components | Trusted React Markdown element overrides |
| extensions | All enabled; directives, math, diagrams, callouts, definitions can each be set false |
| codeOptions | CodeBlock display options; fence metadata overrides selected options |
| tableOptions | Table variant, density, and cellAlign |
| taskListMode | readonly; interactive requires onTaskChange |
| onTaskChange | Receives { line, checked }; the consumer owns the Markdown string and applies the update |
| previews | Read-only registry of explicitly supplied React nodes |
| idPrefix | Generated per document; pass a unique stable string for persistent links |
| className, style, ref, id, ARIA/data | Forwarded to the document div |

Heading and footnote IDs use distinct namespaces. Duplicate heading slugs receive numeric suffixes. A caller-supplied idPrefix must be unique within a page. Standard local fragment links to heading slugs are rewritten to the matching document heading. Tables preserve explicit GFM alignment; tableOptions.cellAlign supplies the fallback. Body fonts come from --ss-font; monospace code uses --ss-font-code.

## Standard Markdown

CommonMark: paragraphs, heading levels 1-6, strong/emphasis (including combined emphasis), inline code, fenced/indented code, quotes, links/reference links, images, ordered/unordered/nested lists, hard breaks and thematic breaks.

GitHub Flavored Markdown: tables, strikethrough, autolinks, task lists and footnotes. The task checkbox is disabled by default. When interactive, update the corresponding source line in the caller; a click never mutates the source itself.

```markdown
# Project
**Bold** and *italic* and ***both*** and ~~old~~ and `code`.

[Link](https://example.com)

- [x] Done
- [ ] Pending

| Name | Count |
| :--- | ---: |
| Atlas | 2 |

Reference.[^note]

[^note]: Supporting information.

> A normal quotation.
```

GitHub-style alerts: `NOTE`, `TIP`, `IMPORTANT`, `WARNING`, `CAUTION`. They compose Alert with static note semantics rather than live status announcements.

```markdown
> [!WARNING]
> Review before updating local files.
```

## Code fences

Specify a language, an optional `filename="App.tsx"`, `lineNumbers`, `wrap`, and a comma-separated range list like `{2,4-6}` in the fence metadata. The `diff` language highlights added and removed lines. Copy uses the exact original code; numbers and visual indicators are not copied. Unsupported languages, excessive code size and highlight failures keep plaintext visible.

CodeBlock uses a compact, theme-aware surface with a thin divider, 6px vertical code padding and a centered 1em language icon beside the filename or language label. Recognized filename extensions select the icon first; otherwise the normalized language (including aliases such as js, ts and py) selects it. Filename-only code blocks also infer the highlighting language. An explicit non-plain language takes precedence for highlighting. Brand SVGs are bundled locally from Simple Icons (CC0), with neutral file or language glyphs where a brand mark is unavailable. No extra icon package is required. Line numbering remains optional.

````markdown
```tsx filename="App.tsx" lineNumbers {2}
export function App() {
  return <Button>Save</Button>;
}
```
````

Math: `$x^2$` and display equations between separate `$$` lines. KaTeX uses trust=false, bounded expansion and size; malformed equations remain readable.

A `diagram` fence renders a native SoftSurface diagram. The `mermaid` fence is accepted for the same supported syntax subset; it does not load Mermaid. Diagrams use typed parsing, React/SVG rendering, shared tokens, opaque centered edge labels, zoom, pan, source copy, expansion and Copy as image (PNG). See [Diagram syntax and API](DIAGRAM.md) for supported families, limitations and migration. A `filetree` fence renders a compact file tree with continuous CSS branch lines for the standard │, ├, └ and ─ characters. Original whitespace and characters remain selectable and copyable; older browsers retain the original text rendering.

Native node shapes inherit SoftSurfaceUI's neutral surfaces, card radius and subtle elevation. Flowchart edge labels use opaque rounded badges; Yes/True use success colors and No/False use danger colors. Other labels remain neutral. Text uses browser font measurements and supports safe line breaks. Unsupported diagram statements produce a readable error.

## Custom directives

Directives follow remark-directive syntax. Inline directives use one colon, leaf directives use two, and container directives use three or more. **An enclosing container must use more colons than its nested containers.** Use matching closing fences, blank lines where appropriate, and quote attributes containing spaces. Unknown directives render their content without executing code or spreading arbitrary attributes.

### Inline directives

| Syntax | Result |
| --- | --- |
| :badge[Stable]{tone=success} | Badge; tone neutral/success/warning/danger; variant soft/solid/outline/ghost |
| :kbd[Ctrl+K] | Semantic keyboard keys |
| :highlight[text] | Highlight |
| :underline[text] | Underline |
| :sup[2] / :sub[2] | Superscript / subscript |
| :abbr[UI]{title="User interface"} | Abbreviation |
| :attachment[Report]{href="/report.pdf"} | Inline download link |
| :link-preview[Docs]{href="https://example.com"} | Inline link |

### Container and leaf directives

```markdown
::toc

::::tabs[Install]{variant=line}
:::tab[pnpm]
pnpm add example
:::
:::tab[npm]
npm install example
:::
::::

:::details[Advanced]{open=true}
Additional settings.
:::

::::accordion
:::section[First]
First section.
:::
:::section[Second]
Second section.
:::
::::

::::steps
:::step[Initialize]
Create your project.
:::
:::step[Render]
Render your content.
:::
::::

::::timeline
:::event[Release]{date="2026-12-06"}
Release notes.
:::
::::

::::cards
:::card[Documentation]{variant=default}
Read the documentation.
:::
:::card[Examples]{variant=recessed}
Try the examples.
:::
::::

:::callout[Custom title]{type=tip}
A helpful suggestion.
:::

:::definitions
::term[Surface]
::description[A visual container.]
:::

:::figure[Example caption]
![Example image](/example.png)
:::

::image[Expand image]{src="/example.png" alt="Example"}
::video[Video]{src="/demo.webm" poster="/poster.png"}
::audio[Audio]{src="/demo.wav"}
::attachment[Report]{href="/report.pdf" filename="Report.pdf" description="PDF document"}
::link-preview[Docs]{href="https://example.com" description="Caller supplied metadata"}

:::properties
::property[content]{type=string required=true description="Markdown source"}
::property[variant]{type=string default=default}
:::

:::api
::property[size]{type=string default=md}
:::

:::preview{name=save-button}
Optional code fence describing the trusted preview.
:::
```

`definitions` uses the explicit term/description directives rather than an additional nonstandard definition-list grammar. `figure` takes a label or caption attribute. `video` and `audio` use native media controls; provide your own accessible media/captions. `image` composes Dialog for enlargement. Attachments use a labeled ghost download icon with a Tooltip, retaining native links and browser download behavior (cross-origin servers may serve inline). Attachment and link metadata use compact shared typography. Rich previews are caller-supplied, not fetched.

```tsx
<Markdown
  content={":::preview{name=save-button}\n:::"}
  previews={{ "save-button": <Button>Save</Button> }}
/>
```

Only trusted React nodes from the caller are rendered by preview directives. Markdown strings cannot evaluate JSX, imports or JavaScript. For source plus preview tabs, include a fenced code example inside the preview directive.

## Individually reusable exports

All exported components have named Props types. A full Markdown install exposes them through Markdown.tsx; smaller installations use the listed nested entry file. The CLI registers each export under its kebab-case name.

| Nested source file | Exports |
| --- | --- |
| typography/MarkdownTypography.tsx | MarkdownHeading, HeadingAnchor, MarkdownParagraph, InlineCode, MarkdownLink, MarkdownRule, MarkdownInline |
| lists/MarkdownLists.tsx | MarkdownList, MarkdownListItem, MarkdownTaskListItem, DefinitionList, DefinitionTerm, DefinitionDescription, Footnote, FootnoteReference |
| code/CodeBlock.tsx | CodeBlock, CodeHeader, CodeCopy, CodeLine, CodePreview |
| tables/MarkdownTable.tsx | MarkdownTable, MarkdownTableHead, MarkdownTableBody, MarkdownTableRow, MarkdownTableHeader, MarkdownTableCell |
| callouts/MarkdownCallout.tsx | MarkdownCallout, MarkdownBlockquote |
| media/MarkdownMedia.tsx | MarkdownImage, ImagePreview, Figure, FigureCaption, MarkdownVideo, MarkdownAudio, FileAttachment, LinkPreview |
| math/MarkdownMath.tsx | MarkdownMath, InlineMath, MathBlock |
| ../diagram/Diagram.tsx | Diagram, DiagramPreview, DiagramSource |
| extensions/MarkdownNavigation.tsx | MarkdownTabs, MarkdownAccordion, MarkdownDetails, TableOfContents |
| extensions/MarkdownStructure.tsx | MarkdownSteps, Timeline, FileTree, MarkdownCard, CardGroup, MarkdownBadge, KeyboardShortcut |
| extensions/MarkdownPreview.tsx | ComponentPreview, PropertyTable, APIReference |

Native formatting remains semantic HTML. MarkdownHeading covers six levels. MarkdownInline covers strong, em, del, u, mark, sup, sub, abbr and kbd. MarkdownList supports ordered and unordered lists; nest actual lists in items. CodeBlock handles numbered, highlighted and diff lines through its props. MarkdownTable reuses Table's generated semantic head and body; the native table primitives are available for individual rows and cells. MarkdownTabs, MarkdownAccordion, MarkdownCard, MarkdownBadge, MarkdownTable and MarkdownRule preserve the underlying component props. CodePreview's code-related props target the nested code surface; ComponentPreview's native props target its Card. ImagePreview targets its wrapper; MarkdownImage targets the thumbnail image.

## Security, accessibility and themes

Raw HTML is skipped. URL schemes are restricted (HTTP/HTTPS and relative paths for media; mailto/tel also for links), and user-supplied directive attributes are allowlisted. Relative and remote image/media URLs can still initiate normal browser requests; use a trusted renderer override or block external media at your application's policy boundary for private/untrusted chat. The consumer's components/previews overrides are trusted application code. Diagram source is bounded and parsed into typed data with escaped SVG text; it cannot execute callbacks or arbitrary HTML. Do not use arbitrary source content as React components.

Prose stays flat with shared font tokens; surfaces are reserved for structured content. Tables and code scroll rather than truncate data. Components use shared elevation, radii, focus states and theme tokens. Highlighting switches colors when the ancestor theme changes. Dark mode uses the existing data-theme attribute. Keyboard navigation, task controls and dialogs use the existing SoftSurfaceUI components.

The documentation includes grouped live examples and an editor/preview playground. Replace sample media URLs with assets hosted by your project.
