# SoftSurface Diagram

SoftSurface Diagram is a native React and SVG diagram engine. The existing source-copy CLI installs its parser, layout, geometry, node and edge components, viewer controls and CSS Modules. No Mermaid, DOMPurify, external layout engine or extra rendering package is required.

## Installation

After a CLI release containing Diagram:

```sh
npx softsurface-ui init
npx softsurface-ui add diagram
```

Import the installed component:

```tsx
import { Diagram } from "./components/ui/components/diagram/Diagram";

export function Example() {
  return <Diagram source={"flowchart TD\nA[Start] --> B{Valid?}\nB -->|Yes| C[Save data]\nB -->|No| D[Show error]"} />;
}
```

Use exactly one of source or data. Both paths use the same native layout and renderer.

```tsx
<Diagram data={{
  direction: "LR",
  nodes: [
    { id: "start", type: "terminal", label: "Start" },
    { id: "check", type: "decision", label: "Valid?" },
    { id: "save", type: "process", label: "Save data" },
  ],
  edges: [
    { from: "start", to: "check", end: "arrow" },
    { from: "check", to: "save", label: "Yes", end: "arrow" },
  ],
}} />
```

## API

| Prop | Purpose |
| --- | --- |
| source | Text diagram definition |
| data | Structured DiagramData; alternative to source |
| title | Accessible title and inline heading; defaults to Diagram |
| imageFilename | Optional PNG filename suggestion (string or callback receiving the validated DiagramData) |
| showSource | Show the source toggle (default true) |
| className, style, ref, id, ARIA/data | Forwarded to the outer Card div |

The inline viewer starts centered at a readable 85% to 100% scale (Gantt starts at natural scale). Expand diagram opens a full-viewport native Dialog with a single stationary toolbar without a visible title or separate header, an accessible dialog name, a close button at the far right, and a canvas filling the remaining height, centered and fitted. Inline and expanded zoom and pan are independent; closing the expanded viewer preserves the inline view. Each new expanded session starts fitted. Drag with a mouse or touch, use Space + drag, or focus the canvas and use arrow keys (Shift + arrow moves farther). The fixed viewport clips the diagram and moves it with camera coordinates, even when the diagram fits entirely inside the viewport. Wheel and trackpad input pans directly; Shift + wheel moves horizontally. Panning does not change zoom or allocate scrollable space. The camera has no scrollbars; OverlayScrollbars continues to serve ordinary scrolling surfaces. The canvas uses grab/grabbing cursors. Hold Control and scroll over the canvas to zoom around the pointer instead of zooming the browser. On touchscreens, drag with one finger to pan, or pinch/spread two fingers to zoom around their moving midpoint. Lifting one finger continues panning without jumping. Both inline and expanded diagram and chart viewers support these gestures. Manual zoom normally ranges from 25% to 300% of natural size; Fit and center may use a smaller scale to show the entire diagram. Fit and center is the single action that restores the fitted scale and centers the complete diagram in either viewer. The initial inline readable scale remains unchanged. Escape closes the expanded viewer. The zoom percentage is informational and never gains focus decoration. Genuine keyboard navigation shows a small internal canvas focus marker, while pointer dragging, Space and modifier keys do not. Forced-colors mode retains a system outline. The viewer also supports source copy, Copy as image and Save image. Both image actions use the same lossless PNG rasterizer with resolved presentation styles and the current theme. They export the entire diagram, independently of viewer zoom and pan, at 2× natural resolution or a proportionally reduced scale to cap the longest side at 4096 pixels. Save image opens a filename dialog with an empty input and a local-time YYYYMMDD_HHMMSS_diagram_type.png placeholder. Blank input uses the suggestion. A caller may supply imageFilename as a string or callback; names are sanitized and the PNG extension is normalized. Cancel does not download. Copy as image requires browser support for image clipboard writing in a secure context and permission; Save image does not require clipboard permission. Both controls are available inline and in fullscreen. Custom web fonts are not embedded in the serialized SVG used for rasterization. The live SVG inherits the application theme and font. Font measurement is deterministic on the server, then updated using the browser's actual font metrics.

Markdown supports both the native `diagram` fence and the `mermaid` fence for the documented compatible syntax. Neither fence loads Mermaid. Install Markdown for this integration; install Diagram alone if Markdown is unnecessary. Existing direct MermaidDiagram consumers must switch to Diagram and remove obsolete copied Mermaid files and unused dependencies. Review local changes before updating source.

## Fullscreen gallery

Opt in to navigation across valid diagrams and charts by wrapping their shared document or container in DiagramGallery. The provider works with native Markdown diagram fences and direct Diagram or chart components. It does not render a wrapper element. Standalone viewers retain their existing single-diagram behavior.

```tsx
import { Diagram, DiagramGallery } from "./components/ui/components/diagram/Diagram";

<DiagramGallery>
  <Diagram source={"flowchart TD\nA[Start] --> B[Finish]"} />
  <Diagram source={"pie\n\"Complete\": 60\n\"Pending\": 40"} />
</DiagramGallery>
```

The floating previous/current/next control appears only in an expanded viewer with at least two valid items. Navigation follows document order, skips invalid diagrams, disables boundary actions, fits and centers the newly selected diagram, and preserves independent inline views. In the active fullscreen gallery, Left/Right arrows select the previous/next item (without wrapping), Shift + any arrow pans the canvas, and Up/Down pan when the canvas has focus. Escape closes the active dialog. The shortcut tooltips and aria-keyshortcuts identify the available actions. Editable controls and other open dialogs retain their own keyboard behavior; standalone and inline canvas arrow-key panning is unchanged. Copy and Save image operate on the selected diagram. Set imageFilename on the provider to customize suggestions for descendants; an individual Diagram or chart can override it. For example, `<DiagramGallery imageFilename={(data) => (data.kind ?? "diagram") + ".png"}>` uses the selected diagram's kind. The input remains empty when the save dialog opens. Use native IconButton with `shape="circle"` for circular action surfaces; its default shape and sizes remain unchanged.

## Supported grammar

This is our own grammar, not a complete implementation of Mermaid. The following subset is supported. Unsupported declarations report the source line rather than silently substituting another diagram type. Blank lines and whole-line %% comments are ignored. Prefer one statement per line.

### Shared diagram styling

All ten diagram families support the same optional style directives after their structural statements. Use explicit element identifiers, or quote a unique node/group label for generated IDs. Duplicate labels must be disambiguated by IDs. Edge indices are zero-based in the parsed relationship order, including generated activity or mind-map edges. In activity diagrams, `:Validate order; as Validate`, `if (Accepted?) then (yes) as Decision`, and `partition "Order service" as Service` declare stable styling identifiers. Mind-map nodes can use `api[API]`; use-case boundaries can use `systemBoundary System [Order management]`.

```diagram
deploymentDiagram
    device Cloud as "Cloud infrastructure" {
        node API as "API server" {
            artifact Service as "Order API"
        }
        node DB as "Database server"
    }
    API --> DB : SQL
    styleDef service fill:#dceee3,stroke:#86ad96,header-fill:#b9dec8
    styleDefault group device fill:#edf2fa,stroke:#8195b1
    applyStyle group API service
    style group DB fill:#f7e8cf,stroke:#b9a077
    style node Service fill:#ffffff,stroke:#538a68
    style edge 0 stroke:#527dad,color:#527dad
```

| Directive | Purpose |
| --- | --- |
| styleDef NAME properties | Define a reusable named style |
| styleDefault node TYPE properties | Set defaults for all nodes or a node type (e.g. class, state, actor, action, decision, start, end, artifact) |
| styleDefault group TYPE properties | Set defaults for all groups or a group kind (group, partition, device, node, environment) |
| styleDefault edge TYPE properties | Set defaults for all, solid or dashed connectors |
| applyStyle node/group/edge ID NAME | Apply a named style to one element |
| style node/group/edge ID properties | Override an individual element |

Use `all` for every element in a target category. Precedence: broad defaults, type defaults, existing flowchart styles, named assignments, individual overrides; later rules at the same level win. The established flowchart `classDef`, `class`, `style ID` and `linkStyle` remain valid.

| Property | Applicable elements |
| --- | --- |
| fill, stroke, color | Node or group surface, outline, text; stroke and color on connectors |
| header-fill, header-color | Class and ER headers; composite state, swimlane, deployment and other group headers |
| member-color, divider | Class members and ER attributes; section dividers (divider also applies to folded notes, subprocesses and group separators) |
| key-fill, key-color | ER key badges |
| lifeline | Sequence participant lifelines |
| label-fill | Existing connector badges, including ER relationship cards and activity decision guards |
| stroke-width, stroke-dasharray | Outline/connector width (0–8) and positive numeric dash pattern, where the notation allows |

Opaque three- or six-digit hexadecimal fills receive automatic black/white text contrast when no explicit color is provided. Existing literal named/alpha colors remain accepted; specify a suitable text color for them. Custom colors stay literal in both themes. Unstyled elements keep theme tokens. Plain UML relationship labels remain plain; solid UML connectors cannot become dashed through shared style directives. Connector markers retain their notation. Arbitrary CSS, URLs and executable values are not supported.

Typed node, group and edge data accept the same optional `DiagramStyle` object (camelCase keys: headerFill, headerColor, memberColor, keyFill, keyColor, labelFill, lifeline, divider, strokeWidth, dash). Chart families use their existing palettes and per-series/slice/task colors, described in CHARTS.md.

### Data flow diagrams (DFD)

Native Gane–Sarson notation uses square external entities, rounded numbered processes, open-ended data stores with an identifier compartment, and solid directional arrows with plain data labels.

```diagram
dataFlowDiagram LR
    title Order management
    level 1
    external Customer "Customer"
    process P1 "1.0" "Receive order"
    process P2 "2.0" "Fulfill order"
    store D1 "Orders"
    Customer --> P1 : Order details
    P1 --> Customer : Order confirmation
    P1 --> P2 : Validated order
    P1 --> D1 : Order record
    D1 --> P2 : Stored order
    styleDefault node dfd-process fill:#dce8f8,stroke:#8195b1
    style node D1 fill:#dceee3,stroke:#86ad96
```

Header: dataFlowDiagram with optional LR (default), RL, TB/TD or BT. Declare external ID "Label", process ID "Number" "Label", and store ID "Label". Process numbers are unique dotted numeric identifiers; the store ID appears in its identifier compartment. Use FROM --> TO : Data label for each directed flow. Separate arrows represent opposite flows. Horizontal DFD placement ranks connected processes together, places external entities beside the main flow, and positions data stores below it. Opposing flows use straight parallel lanes when clear; all other routes use square orthogonal bends only when necessary. Stores keep their natural content-based width and align below their most-connected process. Paired store flows use straight vertical arrows when clear; more distant flows may bend. Labels remain horizontal and close to the corresponding arrow, with measured clearance and multiline wrapping. Process numbers do not imply a connection: author a labeled process-to-process flow when data actually moves between them. Forward references, multiline labels, optional title, shared styling, and automatic orthogonal routing are supported. Style defaults use dfd-external, dfd-process and dfd-store. Use header-fill/header-color and divider for identifier compartments, and color/stroke for flow labels/arrows.

Level 0 is the context diagram and requires exactly one process and no internal stores. Level 1 shows major processes and data stores; Level 2 decomposes a Level 1 process further. Higher levels are supported. The optional level context is an alias for level 0. Each level is authored independently. Omitting the level leaves the decomposition level unspecified. All DFDs default to horizontal LR layout, including typed data; specify TB or BT for vertical layout. Every flow needs a nonempty label and distinct known endpoints with a process at one or both ends. Entity-to-store, entity-to-entity and store-to-store flows are rejected. Automatic decomposition, semantic input/output sufficiency and cross-level balancing are not checked.

Typed data uses kind: "dfd", optional level: "context" | number, node types dfd-external, dfd-process and dfd-store, number for a process number or optional store identifier override, and end: "arrow" with a nonempty label on every edge. Both APIs share validation, layout, styling, Markdown integration, fullscreen, pinch zoom and PNG export.

### Flowcharts

```diagram
flowchart TB
    Start([Start process]) ==> Auth{Authenticated?}
    Auth -->|Yes| Gateway["API Gateway"]
    Auth -.->|No: Redirect| Login[/Login screen/]
    Login --> Start
    subgraph Core ["Core services"]
        direction LR
        Gateway --> Worker[["Worker"]]
        Worker --> DB[("Primary DB<br/>PostgreSQL")]
        subgraph Cache ["Nested cache"]
            Redis[(Redis)]
            DB --- Redis
        end
    end
    Worker -- "Async event" --> Queue>Message broker]
    Queue --> End((End))
    classDef database fill:#e1f5fe,stroke:#0288d1,stroke-width:2px;
    class DB,Redis database;
    linkStyle 1 stroke:#ff0000,stroke-width:2px,stroke-dasharray:5 5;
```

Headers: flowchart or graph, followed by TD/TB, BT, LR or RL. Shapes: rectangle, decision, capsule/rounded node, circle, cylinder, input, subprocess and asymmetric node. Connectors: -->, ---, ==>, -.->, <--, <-->, quoted labels and pipe labels. Chained connectors and forward references are supported. Subgraph groups can nest and set their direction. Safe line breaks use `<br/>` or a literal backslash-n. Class definitions, assignments, node styles and single-index linkStyle accept literal colors, stroke widths and numeric dash arrays only. Custom styles can override the shared palette, so consumers are responsible for contrast.

### Class diagrams

```diagram
classDiagram
    class Repository~T~ {
        <<interface>>
        +findById(id: string) T
        +save(entity: T) void
    }
    class User {
        #id: UUID
        +email: string
        +getId() UUID
    }
    class Order {
        +totalAmount: Decimal
    }
    Repository <|.. User : implements
    User "1" *-- "0..*" Order : places
```

Class declarations, generic labels, stereotypes, attributes and methods use sectioned cards. Supported relationships include inheritance, realization, aggregation, composition, association and dependency, with quoted endpoint cardinalities and relationship labels. The parser displays members as supplied; it does not typecheck the user's UML definitions.

### State diagrams

```diagram
stateDiagram
    [*] --> Idle
    Idle --> Processing : ReceiveJob
    state Processing {
        [*] --> Parsing
        Parsing --> Validating
        Validating --> [*]
    }
    state fork_state <<fork>>
    Processing --> fork_state
    fork_state --> UpdateMetrics
    fork_state --> SendWebhook
    state join_state <<join>>
    UpdateMetrics --> join_state
    SendWebhook --> join_state
    join_state --> [*]
```

Supports initial/final pseudostates scoped to a composite state, labeled transitions, named states and aliases, nested composite state blocks, direction and fork/join bars.

### Activity diagrams

Activity diagrams use their own structured, line-oriented grammar with UML initial/final nodes, rounded actions, decision and merge diamonds, parallel fork/join bars, rectangular object nodes and folded notes.

```diagram
activityDiagram
    |Customer|
    start
    :Submit order;
    |Order service|
    if (Accepted?) then (yes)
        :Reserve inventory;
    else (no)
        :Request update;
    endif
    object Order record
    fork
        :Notify customer;
    fork again
        :Record outcome;
    end fork
    note: Retain the transaction history
    stop
```

Use `start` once, `:Action;` for each action, and `stop` (or `end`) to terminate every path. A condition uses `if (question) then (guard)`, optional `else (guard)`, and `endif`. Yes/True and No/False guards display as green Yes and red No badges without brackets; other guards retain their notation. Surviving branches merge automatically. Activity layouts with or without swimlanes widen to accommodate opposing decision branches and favor straight approaches. Parallel blocks use `fork`, one or more `fork again` statements, and `end fork`; each parallel branch must reach its join. Nested condition, fork and loop blocks are supported. Use `while (condition) is (yes)` and `endwhile (no)` for a pre-test loop, or `repeat` and `repeat while (condition) is (yes) not (no)` for a post-test loop. The guard labels are optional and default to yes and no. Each loop must contain a live body and returns to a merge in its original lane. `|Lane name|` or `partition Lane name` changes the current vertical swimlane, and repeating a lane name returns to that lane. Branches restore the original lane at their merge/join; unlabeled actions before the first lane appear in the first lane. Use `object Name` for an object node in the flow and `note: Text` for a non-flow annotation on the preceding node. The activity grammar is a native subset, not full PlantUML: signals and exception handlers are not currently supported.

### Deployment diagrams

```diagram
deploymentDiagram
    direction LR
    device Client as "Client device" {
        artifact Browser as "Browser app"
    }
    device Server as "Application server" {
        environment Runtime as "Node.js runtime" {
            artifact API as "Order API"
        }
    }
    node Database as "Database server" {
        artifact Schema as "Order schema"
    }
    Client --- Server : HTTPS
    Server --- Database : SQL
```

Declare `device ID`, `node ID` or `environment ID`, optionally followed by `as "Label"`. A trailing opening brace begins a nested deployment node; close it with `}` on its own line. Devices and execution environments display their UML stereotypes, and artifacts use folded-document shapes. `artifact ID as "Label"` can be placed inside a node or at the root. Solid `---` communication paths are unmarked, `-->` is directed, and `..>` is a dashed open dependency; append `: protocol or <<deploy>>` for an optional label. Choose `direction LR`, `TB`, `BT` or `RL` globally or within a container. IDs are unique and relationships may reference artifacts or deployment containers. Structured data uses kind `activity` or `deployment`, the new action/merge/object/note/artifact node types, and group kinds partition/device/node/environment.

### Use-case diagrams

```diagram
usecase
direction LR
actor Customer
actor Admin
actor Gateway as "Payment Gateway" <<system>>
systemBoundary "Order Management"
    Login("Sign in")
    Order("Place order")
    Track("Track order")
    Manage("Manage orders")
end
Customer --- Login
Customer --- Order
Customer --- Track
Admin --- Manage
Gateway --- Order
Order ..> Login : <<include>>
```

The native header is usecase. Actors, elliptical use cases, nested system boundaries, associations and dashed include/extend relations are supported. Human actors are placed on the left and explicitly classified system actors on the right, outside the system boundaries, independently of relationship direction. Actors default to human; use `actor Gateway as "Payment Gateway" <<system>>` or `actor Gateway <<system>>` for non-human actors. Structured actor nodes use `actorKind: "human" | "system"`. All relationships use straight connectors. Actor-to-use-case associations use solid lines from the actor's torso to the actual ellipse outline, without arrowheads. Use `---` for associations; solid `-->` associations are normalized to the same UML style. Include and extend relations use dashed open arrows, while generalizations retain hollow triangles. Leaf boundaries compare vertical, aligned multi-column and staggered arrangements using relationships rather than declaration order. Candidate scoring evaluates internal dependencies and actor associations together, with the same actor placement used by the final layout. For up to six use cases and 18 local relationships, every permutation of the candidate slots is evaluated; larger boundaries use bounded local search. A small shortlist is rerouted and scored against actual straight connector geometry and label clearance for boundaries of up to 16 use cases and 40 local relationships. Dense inputs retain bounded center-line search. Hidden connectors and label collisions take precedence over crossings, length and compactness. A clear vertical arrangement remains preferred; wider layouts are selected when they improve readability. Search uses canonical node identities and stable tie-breaking. Dense layouts may have intersecting straight relationships. This is a native UML rendering, not Mermaid-generated SVG.

### Additional diagram families

Nested sibling boundaries are arranged side by side when a boundary contains only other boundaries. Use-case branches inside nested boundaries may occupy separate columns to reduce shared paths. The layout searches for clear positions for straight connectors and boundary titles. Dependency labels are plain UML text parallel to their respective dashed lines, with no card, border or line mask. The use-case layout evaluates a roomier grid when the measured text and arrowhead need additional space between the ellipses; it prefers sufficient clearance at both ends while retaining straight routes and minimizing crossings. ASCII `<<include>>` and `<<extend>>` render as `«include»` and `«extend»`. Labels search both sides of the connector, preferring above horizontal lines and beside vertical lines; they shift along the path to avoid nearby nodes, labels and other connectors. Include points toward included behavior; extend points toward the base use case. The renderer preserves authored direction. Connector masks are not used. In dense graphs, crossings may remain where a clear straight connection is unavailable.

The Diagram Playground includes working examples of each supported family:

| Header | Supported subset |
| --- | --- |
| sequenceDiagram | Participants, actors, aliases, solid/dashed messages and self-messages |
| erDiagram | Entity attributes, identifying/non-identifying relationships, crow's-foot cardinalities |
| mindmap | Indentation hierarchy, plain labels, rectangle and circular root labels |
| gantt | Title, section, ISO dates, day durations, preceding-task dependencies, status and milestone |
| pie | Title, quoted categories and nonnegative values |
| xychart | Title, category x-axis, optional numeric y-axis range, bar and line series |
| areaChart, donutChart, scatterChart, radarChart, histogramChart, heatmapChart, boxplotChart, funnelChart, waterfallChart, treemapChart, bubbleChart, gaugeChart | Native chart header plus bounded JSON object; see [CHARTS.md](CHARTS.md) for models and examples |

Examples:

```diagram
sequenceDiagram
    actor User
    participant API as API Gateway
    User->>API: Save project
    API-->>User: Success
```

```diagram
erDiagram
    CUSTOMER {
        UUID id PK
        string email
    }
    ORDER {
        UUID id PK
        UUID customer_id FK
    }
    CUSTOMER ||--o{ ORDER : places
```

```diagram
mindmap
  root((SoftSurface))
    Components
      Buttons
      Fields
    Content
      Markdown
      Diagrams
```

```diagram
gantt
    title Release plan
    dateFormat YYYY-MM-DD
    section Development
    Build :active, build, 2026-12-01, 7d
    Test :test, after build, 3d
    Release :milestone, release, after test, 0d
```

```diagram
pie
    title Status
    "Complete" : 42
    "Active" : 28
    "Planned" : 30
```

```diagram
xychart
    x-axis [Jan, Feb, Mar]
    y-axis "Requests" 0 --> 100
    bar [30, 52, 45]
    line [25, 45, 60]
```

Advanced Mermaid grammar such as sequence activation/loop/alt blocks, custom diagram directives, arbitrary icons, rich HTML, full style languages, advanced timeline calendars and unsupported diagram families is not supported. The layout is deterministic and bounded; dense or cyclic graphs can still produce crossed/overlapping connectors. Custom layouts can be supplied through the lower-level positioned SVG components.

## Native components

Install individual kebab-case entries or the full diagram entry. Diagram.tsx re-exports the public native components, model types, parser, graph layout and text measurement helper.

| File within components/diagram | Named exports |
| --- | --- |
| Diagram.tsx | Diagram, DiagramPreview, DiagramSource |
| DiagramCanvas.tsx | DiagramCanvas |
| DiagramToolbar.tsx | DiagramToolbar |
| nodes/DiagramNode.tsx | DiagramNode, DiagramText |
| nodes/FlowchartNodes.tsx | ProcessNode, DecisionNode, TerminalNode, DatabaseNode |
| nodes/UMLNodes.tsx | UseCaseNode, ActorNode, ClassNode, EntityNode, StateNode, ForkNode, JoinNode |
| nodes/DiagramGroup.tsx | DiagramGroup |
| edges/DiagramEdge.tsx | DiagramEdge, DiagramMarkers |
| edges/DiagramEdgeLabel.tsx | DiagramEdgeLabel |

Node props contain the positioned node and DiagramTextMetrics. Their native customization target is the SVG group; DiagramEdge targets a path and DiagramText targets a text element. The canvas owns the SVG viewBox and unique marker namespace. Create text metrics for your font and size with createTextMetrics; a deterministic fallback is available for server rendering. Use Diagram for automatic sizing and positioning, which recalculates after browser font loading.

## Security and limits

### Diagram presentation

Graph routing considers occupied entry and exit ports together, including curved edges. Unoccupied card faces use their exact midpoint; alternate offsets are considered when that attachment is crowded. Curved decision branches retain shape-aware attachment, and UML actor associations intentionally share the torso anchor. Class multiplicities are plain text positioned outside relationship markers and node boundaries. Solid synchronous sequence messages (`->>`) use filled heads, asynchronous messages (`->`) use open heads, and both supported dashed reply spellings (`-->`, `-->>`) render open heads. UML state transitions, activity flows and directed deployment paths use open arrowheads. Sequence participants have rectangular heads and aligned lifeline starts. Filled arrow shafts end at the marker base rather than extending to its tip. Filled and open arrowheads share the same painted proportions; default dash phase aligns terminal dashes without adding solid extensions. Gantt dependency tips attach directly to task bars and milestone diamonds. Requests remain solid and responses remain dashed, with lighter dashed lifelines.

Gantt axes use a two-level UTC calendar header: individual days grouped by month and year for up to 31 displayed days, Monday-aligned weeks for up to 182 days, and calendar months or coarser periods for longer schedules. Weekend columns are shaded in day view. Bars align with calendar boundaries; end dates are exclusive, so a task starting Dec 1 with a 3d duration occupies Dec 1–3 and ends at the Dec 4 boundary. Milestones have their own date column. Task tooltips expose exact start, end and duration, and dependency paths have rounded corners. The timeline opens at natural scale with horizontal camera panning; Fit and center can explicitly shrink it. XY charts include a series legend, measured axis labels, optional y-axis title, rounded bars, high-contrast line points and plot clipping for an explicit axis range. No additional chart or diagram dependency is required. Crowded layouts may still require expansion or zoom, and very dense graphs may have overlapping routes or shared ports.

The parser builds typed data, not HTML, CSS strings or executable code. React emits ordinary escaped SVG text. No network requests or source-directed callbacks are executed. Click/configuration directives and unsupported styling are rejected. Labels have a 1,000-character limit, total source and model text are bounded to 20,000 characters, with up to 100 nodes, 200 edges, 30 groups and eight group nesting levels. Charts and timelines have separate bounded row counts. Explicitly supplied React props are application code, not untrusted source.

Graph layout ranks dependencies and lays out nested groups. Bounded forward and backward ordering sweeps compare candidate ranks for fewer estimated crossings and shorter lateral paths without changing dependency direction or group membership. Activity swimlanes retain their declared order, while the graph optimizer improves branch ordering within flow ranks. Sequence message order, timeline chronology and chart data ordering remain semantic and are not rearranged. Unobstructed offset forward flowchart edges use smooth cubic Bézier curves; return edges and obstructed routes retain rounded orthogonal routing using bounded candidate paths and a grid search. It prefers separate decision branches and discourages crowded parallel lanes, with shape-aware ports and arrowhead tips directly on node boundaries, including fork/join bars, curved connectors and deployment containers. UML actor associations remain straight even when dense layouts introduce crossings. Layer and column spacing reserve measured label lengths, corner clearance and endpoint multiplicity space before routing. Shared label placement targets 20 SVG units of breathing room beyond endpoint allowances at both ends; sequence messages use the same measured spacing. In crowded graphs, collision avoidance can take precedence over this preferred clearance. Prefer straight runs that accommodate labels; expand layout rather than cramping them around bends. Flowchart, mindmap and ER relationship labels retain centered badges. UML relationship labels use upright plain text parallel to their paths, normally with a two-unit gap from compact text bounds, moving farther away only to avoid collisions; activity Yes/No guards use semantic badges; class multiplicities are compact horizontal plain text close to their corresponding endpoints, outside relationship markers and bends. All labels search for clear positions away from other labels, unrelated paths, node boundaries and sharp bends where possible. Node geometry and compact, high-contrast edge markers are native SVG primitives. Default connector strokes, outlined cardinality and UML markers, actor figures and state rings share the 1.5px --ss-stroke-width token and rounded joins and caps. Filled arrows, open arrows and inheritance triangles share 10 × 10 SVG-unit painted dimensions, including the outline; aggregation and composition diamonds use 12 × 10. The outlined shapes' centerline dimensions compensate for the shared marker stroke width. Arrowheads meet the painted outer border, accounting for the node outline and marker stroke. Default dashed connectors retain 5-unit dashes and 4-unit gaps. Their dash phase aligns a complete terminal dash with the tip of an open arrow or the rear of a filled or hollow symbol, without overlapping solid marker extensions. Explicit custom dash patterns and offsets remain unchanged. Crow's-foot symbols have consistent branch proportions, separated circles and bars, and inherit the connector color. Explicit custom and thick connector widths may differ from the default marker width. All geometry scales together with viewer zoom. Node text and relationship labels use measured glyph bounds. Class compartments, sequence heads, use-case boundaries and activity objects use square corners; actions and states remain rounded. UML structural nodes omit decorative shadows. ER entities use rounded cards, compact headers, subtle elevation and measured type, name and key columns. Relationship names appear in centered rounded cards on their connectors. Composite states have a header divider; nested deployment nodes retain their three-dimensional notation. These conventions align the supported subset with [OMG UML 2.5.1](https://www.omg.org/spec/UML/2.5.1/) without claiming full UML conformance. Live diagrams use the actual shared SoftSurfaceUI tokens; copied PNG images carry the resolved colors and geometry.
