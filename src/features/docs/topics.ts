export type DocsGroup =
  | "Getting started"
  | "Markdown"
  | "Diagrams"
  | "Charts"
  | "Reference";

export interface DocsTopic {
  id: string;
  title: string;
  group: DocsGroup;
  description: string;
  keywords?: string;
}

export const docsGroups: DocsGroup[] = [
  "Getting started",
  "Markdown",
  "Diagrams",
  "Charts",
  "Reference",
];

export const docsTopics: DocsTopic[] = [
  {
    id: "introduction",
    title: "Introduction",
    group: "Getting started",
    description:
      "Explore the Markdown-native workspace for diagrams, charts, and documents.",
  },
  {
    id: "quick-start",
    title: "Quick start",
    group: "Getting started",
    description:
      "Write your first diagram and learn the editor, live preview, and export workflow.",
  },
  {
    id: "ai-workflow",
    title: "AI workflow",
    group: "Getting started",
    description: "Generate and refine valid Markform source with any AI agent.",
    keywords: "ChatGPT Claude Gemini prompt instructions llms",
  },
  {
    id: "markdown",
    title: "Markdown basics",
    group: "Markdown",
    description:
      "Headings, formatting, lists, tables, links, footnotes, and alerts.",
    keywords: "CommonMark GFM task lists",
  },
  {
    id: "code-math",
    title: "Code and math",
    group: "Markdown",
    description:
      "Syntax-highlighted code, fenced diagrams, file trees, and equations.",
    keywords: "KaTeX code blocks filetree mermaid LaTeX",
  },
  {
    id: "directives",
    title: "Rich directives",
    group: "Markdown",
    description:
      "Tabs, callouts, steps, cards, and other supported Markdown extensions.",
    keywords: "badge kbd tabs accordion details timeline toc",
  },
  {
    id: "diagram-styling",
    title: "Diagram styling",
    group: "Diagrams",
    description:
      "Customize colors, headers, borders, lifelines and relationships across every diagram family.",
    keywords:
      "styleDef styleDefault applyStyle fill stroke color header-fill UML colors",
  },
  {
    id: "flowchart",
    title: "Flowchart",
    group: "Diagrams",
    description: "Map processes, decisions, and connected systems.",
    keywords: "graph TD TB LR RL subgraph classDef linkStyle",
  },
  {
    id: "dfd",
    title: "Data flow diagram",
    group: "Diagrams",
    description:
      "Model data flows between external entities, numbered processes and data stores at context and detailed levels.",
    keywords:
      "dataFlowDiagram DFD Gane Sarson context level 0 level 1 level 2 data store process external entity",
  },
  {
    id: "sequence",
    title: "Sequence diagram",
    group: "Diagrams",
    description: "Describe messages between actors and participants.",
    keywords: "sequenceDiagram lifeline synchronous asynchronous",
  },
  {
    id: "class",
    title: "Class diagram",
    group: "Diagrams",
    description: "Model classes, interfaces, members, and UML relationships.",
    keywords: "classDiagram inheritance composition aggregation multiplicity",
  },
  {
    id: "usecase",
    title: "Use-case diagram",
    group: "Diagrams",
    description:
      "Model actors, system boundaries, and required or optional behavior.",
    keywords: "usecase actor systemBoundary include extend system",
  },
  {
    id: "activity",
    title: "Activity diagram",
    group: "Diagrams",
    description:
      "Describe actions, decisions, loops, parallel branches, and swimlanes.",
    keywords: "activityDiagram partition if endif fork while repeat",
  },
  {
    id: "state",
    title: "State diagram",
    group: "Diagrams",
    description: "Represent lifecycles, transitions, and composite states.",
    keywords: "stateDiagram fork join pseudostate",
  },
  {
    id: "er",
    title: "Entity relationship",
    group: "Diagrams",
    description: "Describe database entities, keys, and cardinalities.",
    keywords: "erDiagram primary foreign PK FK crow foot",
  },
  {
    id: "deployment",
    title: "Deployment diagram",
    group: "Diagrams",
    description:
      "Show infrastructure nodes, execution environments, and artifacts.",
    keywords: "deploymentDiagram device node environment artifact",
  },
  {
    id: "mindmap",
    title: "Mind map",
    group: "Diagrams",
    description: "Organize ideas into a hierarchy using indentation.",
    keywords: "mindmap root",
  },
  {
    id: "gantt",
    title: "Gantt chart",
    group: "Charts",
    description:
      "Visualize schedules, dependencies, milestones, and task colors.",
    keywords: "gantt dateFormat sectionColor statusColor",
  },
  {
    id: "pie",
    title: "Pie chart",
    group: "Charts",
    description: "Show category proportions with configurable slice colors.",
    keywords: "pie palette color",
  },
  {
    id: "xy",
    title: "XY chart",
    group: "Charts",
    description: "Compare bar and line series across categories.",
    keywords: "xychart x-axis y-axis palette color",
  },
  {
    id: "area",
    title: "Area chart",
    group: "Charts",
    description: "Show magnitude and change across an ordered series.",
    keywords: "areaChart labels series palette",
  },
  {
    id: "donut",
    title: "Donut chart",
    group: "Charts",
    description: "Compare parts of a whole in a ring.",
    keywords: "donutChart proportions",
  },
  {
    id: "scatter",
    title: "Scatter chart",
    group: "Charts",
    description: "Explore relationships between two numeric variables.",
    keywords: "scatterChart points x y",
  },
  {
    id: "radar",
    title: "Radar chart",
    group: "Charts",
    description: "Compare profiles across multiple dimensions.",
    keywords: "radarChart labels max series",
  },
  {
    id: "histogram",
    title: "Histogram",
    group: "Charts",
    description: "Group numeric observations into frequency bins.",
    keywords: "histogramChart values bins",
  },
  {
    id: "heatmap",
    title: "Heatmap",
    group: "Charts",
    description: "Encode a matrix of numeric values with color intensity.",
    keywords: "heatmapChart rows columns matrix",
  },
  {
    id: "boxplot",
    title: "Box plot",
    group: "Charts",
    description: "Compare distributions of numeric observations.",
    keywords: "boxplotChart quartiles median",
  },
  {
    id: "funnel",
    title: "Funnel chart",
    group: "Charts",
    description: "Show values across sequential conversion stages.",
    keywords: "funnelChart stages",
  },
  {
    id: "waterfall",
    title: "Waterfall chart",
    group: "Charts",
    description:
      "Visualize positive and negative contributions to a running total.",
    keywords: "waterfallChart delta",
  },
  {
    id: "treemap",
    title: "Treemap",
    group: "Charts",
    description: "Represent hierarchical proportions as nested rectangles.",
    keywords: "treemapChart children value",
  },
  {
    id: "bubble",
    title: "Bubble chart",
    group: "Charts",
    description: "Compare x, y, and magnitude in a single plot.",
    keywords: "bubbleChart points size",
  },
  {
    id: "gauge",
    title: "Gauge",
    group: "Charts",
    description: "Show a single measurement against a bounded range.",
    keywords: "gaugeChart min max value",
  },
  {
    id: "limits",
    title: "Syntax and limits",
    group: "Reference",
    description:
      "Understand supported grammar, rendering limits, security, and compatibility.",
    keywords: "Mermaid PlantUML validation error 100 nodes 200 edges",
  },
];

export function docsHref(id: string) {
  return id === "introduction" ? "/docs" : "/docs/" + id;
}

export function findTopic(id: string) {
  return docsTopics.find((topic) => topic.id === id);
}

export interface DocsSearchEntry extends DocsTopic {
  text: string;
}
