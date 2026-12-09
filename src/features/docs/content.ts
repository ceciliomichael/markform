import { readFile } from "node:fs/promises";
import path from "node:path";
import { isExtendedKind } from "@/components/ui/components/charts/internal/chartModels";
import { examples } from "@/features/studio/examples";
import { extendedChartExample } from "./chartExamples";
import { type DocsSearchEntry, type DocsTopic, docsTopics } from "./topics";

export interface DocSection {
  id: string;
  title: string;
  markdown?: string;
  example?: string;
  code?: string;
}
export interface DocsPageData {
  topic: DocsTopic;
  sections: DocSection[];
}

function sectionBody(source: string, heading: string): string {
  const lines = source.split(/\r?\n/);
  let start = -1;
  let depth = 0;
  let fence: string | undefined;
  for (let i = 0; i < lines.length; i++) {
    const marker = /^\s{0,3}(`{3,}|~{3,})/.exec(lines[i])?.[1];
    if (marker) {
      if (!fence) fence = marker;
      else if (
        marker[0] === fence[0] &&
        marker.length >= fence.length &&
        lines[i].trim() === marker
      )
        fence = undefined;
      continue;
    }
    if (fence) continue;
    const match = /^(#{1,6})\s+(.+)$/.exec(lines[i]);
    if (!match) continue;
    if (start >= 0 && match[1].length <= depth)
      return lines.slice(start, i).join("\n").trim();
    if (start < 0 && match[2] === heading) {
      start = i + 1;
      depth = match[1].length;
    }
  }
  if (start < 0) throw new Error("Missing documentation section: " + heading);
  return lines.slice(start).join("\n").trim();
}

function diagramExample(body: string) {
  const match = /```diagram\r?\n([\s\S]*?)\r?\n```/.exec(body);
  if (!match) throw new Error("Missing documented diagram example.");
  return {
    source: match[1].trimEnd(),
    syntax: body.replace(match[0], "").trim(),
  };
}

const chartSyntax: Record<string, { source: string; syntax: string }> = {
  gantt: {
    source:
      "gantt\n    title Release plan\n    dateFormat YYYY-MM-DD\n    section Development\n    sectionColor Development : #527dad\n    statusColor done : #4f947b\n    Build :done, build, 2026-12-01, 7d\n    Test :active, test, after build, 3d, color:#b48746\n    Release :milestone, release, after test, 0d",
    syntax:
      "Use ISO dates (YYYY-MM-DD), day durations such as `7d`, or an explicit end date. Give tasks unique IDs; `after build` refers to a preceding task ID. Supported statuses are `done`, `active`, `crit`, and `milestone`. End dates are exclusive. Use `sectionColor Section : #527dad`, `statusColor done : #4f947b`, or a final `, color:#b48746` on a task to customize its color.",
  },
  pie: {
    source:
      'pie\n    title Project status\n    palette [#4f947b, #527dad, #b48746]\n    "Complete" : 42\n    "Active" : 28\n    "Planned" : 30 color:#b48746',
    syntax:
      "Use quoted category labels and nonnegative numeric values with a positive total. Add an optional `title`. The `palette [#4f947b, #527dad, #b48746]` declaration selects colors in order; append `color:#b48746` to a slice to override its color.",
  },
  xy: {
    source:
      'xychart\n    title Monthly requests\n    x-axis [Jan, Feb, Mar]\n    y-axis "Requests" 0 --> 100\n    bar "Actual" [30, 52, 45] color:#527dad\n    line "Target" [25, 45, 60] color:#4f947b',
    syntax:
      'Use `xychart`, a category `x-axis` and one or more `bar` or `line` series. Each series must match the number of categories. Optional quoted series names appear in the legend. Set the numeric y-axis range with `y-axis "Requests" 0 --> 100`. Use a `palette` or append `color:#527dad` to a series.',
  },
};

const diagramHeadings: Record<string, string> = {
  flowchart: "Flowcharts",
  class: "Class diagrams",
  state: "State diagrams",
  activity: "Activity diagrams",
  deployment: "Deployment diagrams",
  usecase: "Use-case diagrams",
};

const otherDiagramSyntax: Record<string, string> = {
  sequence:
    "Declare participants with `participant ID as Label` or `actor ID`. Messages follow declaration order. Use `A->>B: Message` for a synchronous message, `A->B: Message` for asynchronous messages and `B-->>A: Reply` or `B-->A: Reply` for dashed replies. Self-messages are supported. Advanced activation, loop and alt blocks are not part of this grammar.",
  er: "Declare entities in braces, one attribute per line as `type name` with optional `PK`, `FK` or `UK` key markers. Relationships use crow's-foot cardinality markers, for example `CUSTOMER ||--o{ ORDER : places`. Use unique entity identifiers and quote relationship labels when needed.",
  mindmap:
    "Start with the `mindmap` header and one root. Indentation determines hierarchy. Plain labels, rectangular labels and a circular root such as `root((Project))` are supported. Use consistent indentation and descriptive, concise labels.",
};

function exampleSections(source: string, syntax: string): DocSection[] {
  return [
    { id: "example", title: "Live example", example: source },
    {
      id: "source",
      title: "Markdown source",
      markdown:
        "Copy the entire fenced block into the Markform editor to reproduce the example.",
      code: "```diagram\n" + source + "\n```",
    },
    { id: "syntax", title: "Syntax and usage", markdown: syntax },
  ];
}

export async function loadDocs(): Promise<DocsPageData[]> {
  "use cache";
  const base = path.join(process.cwd(), "docs", "softsurfaceui", "docs");
  const [diagram, markdown] = await Promise.all([
    readFile(path.join(base, "DIAGRAM.md"), "utf8"),
    readFile(path.join(base, "MARKDOWN.md"), "utf8"),
  ]);
  return docsTopics.map((topic) => {
    let sections: DocSection[];
    switch (topic.id) {
      case "introduction":
        sections = [
          {
            id: "what-is-markform",
            title: "What is Markform?",
            markdown:
              "Markform turns Markdown into diagrams, charts, and documents. Write directly in the source editor or ask an AI agent to produce the same portable text format. The live preview uses the native Softsurface UI renderer rather than an external diagram engine.\n\nYour source is the single source of truth. The application runs locally in your browser and does not require an account or a paid AI API.",
          },
          {
            id: "create",
            title: "Create your first diagram",
            example: examples[0].source,
          },
          {
            id: "workflow",
            title: "One workflow, many outputs",
            markdown:
              "1. Write or generate Markdown.\n2. Check the live preview and correct syntax errors.\n3. Expand any diagram to inspect it, then copy it as an image or download the Markdown.\n\nUse the sidebar to explore diagram families, charts and formatting. Start with the [quick start](/docs/quick-start) or the [AI workflow](/docs/ai-workflow).",
          },
        ];
        break;
      case "quick-start":
        sections = [
          {
            id: "write",
            title: "Write your first diagram",
            markdown:
              "Open [Markform](/) and paste the following block into the Markdown editor. The language identifier must be `diagram`; the first line inside the fence selects the diagram family.",
            code: "```diagram\n" + examples[0].source + "\n```",
          },
          {
            id: "preview",
            title: "Inspect the result",
            example: examples[0].source,
            markdown:
              "The right-hand preview updates as you edit. Use the resize handle to change panel widths. The diagram toolbar supports zoom, Fit and center, source, image copy, PNG download, and expansion. Drag freely in any direction (with or without Space), use the mouse wheel or arrow keys to pan, and use Control + scroll to zoom toward the pointer.",
          },
          {
            id: "save",
            title: "Save and share your work",
            markdown:
              "Markform saves the current document locally. Use File → Download Markdown for a portable copy or File → Import Markdown to load another document. Copy as image and Save image export the whole diagram as a PNG in the current theme. Clipboard copying requires browser image-clipboard support; downloading does not. On smaller screens, use the Editor and Preview buttons to switch panels.",
          },
        ];
        break;
      case "ai-workflow":
        sections = [
          {
            id: "instructions",
            title: "Give your agent the grammar",
            markdown:
              "Open AI guide in the editor and copy the self-contained authoring reference. It covers all ten diagram families, fifteen chart families, shared graph styling, Markdown, math and rich document directives, with parser-checked examples and practical constraints. You can also access the [plain-text reference](/llms-full.txt) directly or give an agent the [llms.txt entry point](/llms.txt).",
          },
          {
            id: "prompt",
            title: "Describe the outcome",
            markdown:
              "Describe the outcome, actual actors or entities, relationships, data and edge cases. Ask for literal Markdown inside a copyable four-backtick markdown code block, with each diagram or chart enclosed by its own three-backtick diagram fence. Copy only the contents of the outer block into Markform. Use canonical headers and native syntax, not full Mermaid or PlantUML grammar. For DFDs, author and balance each decomposition level separately.",
            code: "Create a use-case diagram for an order management system. Include customer, administrator, and payment gateway actors. Mark the gateway as a system actor. Follow the supplied Markform grammar and return only a copyable Markdown code block containing the required diagram fence.",
          },
          {
            id: "review",
            title: "Review and iterate",
            markdown:
              "Paste the result into Markform and verify labels, relationship directions, branches, cardinalities and chart values. Parser validation does not prove business correctness or balance DFD levels. If the renderer reports an unsupported statement, give the agent that error and the relevant syntax page. Keep existing source and request focused revisions rather than regenerating unrelated sections.",
          },
        ];
        break;
      case "markdown":
        sections = [
          {
            id: "formatting",
            title: "Standard Markdown",
            markdown: sectionBody(markdown, "Standard Markdown"),
          },
          {
            id: "preview",
            title: "Rendered document",
            markdown:
              "### Project checklist\n\nA **Markdown document** can combine text, diagrams, tables and tasks.\n\n- [x] Define the process\n- [ ] Review the output\n\n| Stage | Status |\n| --- | --- |\n| Design | Complete |\n| Review | Planned |\n\n> [!TIP]\n> Keep the source portable and readable.",
          },
        ];
        break;
      case "code-math":
        sections = [
          {
            id: "fences",
            title: "Code fences and equations",
            markdown: sectionBody(markdown, "Code fences").replace(
              "(DIAGRAM.md)",
              "(/docs/flowchart)",
            ),
          },
          {
            id: "live-diagram",
            title: "Diagram fences",
            example: examples[0].source,
            markdown:
              "Both the `diagram` and `mermaid` language identifiers accept the same native subset. Use `diagram` for new Markform documents.",
          },
          {
            id: "math",
            title: "Math preview",
            markdown:
              "Use inline math such as $x^2$ or a display block:\n\n$$\na^2+b^2=c^2\n$$",
          },
        ];
        break;
      case "directives":
        sections = [
          {
            id: "directives",
            title: "Directive syntax",
            markdown: sectionBody(markdown, "Custom directives")
              .split(/\n### /)[0]
              .trim(),
          },
          {
            id: "inline",
            title: "Inline directives",
            markdown: sectionBody(markdown, "Inline directives"),
          },
          {
            id: "containers",
            title: "Container and leaf directives",
            markdown:
              sectionBody(markdown, "Container and leaf directives") +
              "\n\nMarkform does not expose a caller-provided React preview registry. Use ordinary Markdown and the supported source-based directives in your documents.",
          },
          {
            id: "live",
            title: "Rendered example",
            markdown:
              ":badge[Stable]{tone=success} &nbsp; :kbd[Ctrl+K]\n\n::::tabs[Platforms]{variant=line}\n:::tab[Editor]\nWrite Markdown and diagrams.\n:::\n:::tab[Preview]\nInspect the rendered result.\n:::\n::::",
          },
        ];
        break;
      case "diagram-styling": {
        const example = diagramExample(
          sectionBody(diagram, "Shared diagram styling"),
        );
        sections = exampleSections(example.source, example.syntax);
        break;
      }
      case "dfd": {
        const example = diagramExample(
          sectionBody(diagram, "Data flow diagrams (DFD)"),
        );
        sections = exampleSections(example.source, example.syntax);
        for (const preset of examples.filter((item) =>
          ["dfd-context", "dfd-detail"].includes(item.id),
        )) {
          sections.push({
            id: preset.id,
            title:
              preset.id === "dfd-context"
                ? "Level 0: context"
                : "Level 2: process decomposition",
            markdown: preset.description,
            example: preset.source,
            code: "```diagram\n" + preset.source + "\n```",
          });
        }
        break;
      }
      case "limits":
        sections = [
          {
            id: "supported",
            title: "Supported syntax",
            markdown:
              "Use the syntax documented for each family in the sidebar. Markform is not a complete implementation of Mermaid or PlantUML. Unsupported statements may produce readable parser errors. The source may include whole-line `%%` comments in diagram blocks.\n\nThe [full AI guide](/llms-full.txt) contains the upstream reference and additional supported chart syntax.",
          },
          {
            id: "bounds",
            title: "Renderer limits",
            markdown:
              "Diagram source and model text are bounded to 20,000 characters, with up to 100 nodes, 200 edges, 30 groups and eight group nesting levels. Individual labels have a 1,000-character limit. Charts and timelines have separate bounded row counts. Split very large diagrams into smaller blocks. Layout is deterministic, but dense graphs may contain intersecting relationships.",
          },
          {
            id: "security",
            title: "Security and accessibility",
            markdown:
              "Diagram text is parsed into typed data and escaped SVG, not executable code. Raw HTML is skipped by the Markdown renderer. External media can still make ordinary browser network requests. Keyboard navigation and native scrolling remain available; image copy depends on browser support.",
          },
        ];
        break;
      default: {
        if (isExtendedKind(topic.id)) {
          const example = extendedChartExample(topic.id);
          sections = exampleSections(example.source, example.syntax);
        } else if (chartSyntax[topic.id]) {
          const example = chartSyntax[topic.id];
          sections = exampleSections(example.source, example.syntax);
        } else if (diagramHeadings[topic.id]) {
          const example = diagramExample(
            sectionBody(diagram, diagramHeadings[topic.id]),
          );
          sections = exampleSections(example.source, example.syntax);
        } else {
          const example = examples.find((item) => item.id === topic.id);
          if (!example) throw new Error("Missing example: " + topic.id);
          sections = exampleSections(
            example.source,
            otherDiagramSyntax[topic.id],
          );
        }
      }
    }
    return { topic, sections };
  });
}

export async function loadDocsSearch(): Promise<DocsSearchEntry[]> {
  const pages = await loadDocs();
  return pages.map(({ topic, sections }) => ({
    ...topic,
    text: sections
      .map((section) =>
        [section.title, section.markdown, section.example, section.code]
          .filter(Boolean)
          .join(" "),
      )
      .join(" "),
  }));
}
