# Soft Surface Design

Neutral light and near-black dark themes, 14px raised surfaces, 8px controls, layered contact and ambient shadows, recessed fields, floating overlays, flat table rows and intentional semantic colors. CSS Modules only. Components use namespaced CSS variables and native semantic controls where possible. Keyboard focus must remain distinguishable; avoid saturated focus rings. Respect reduced motion. Use React, not framework-specific routing or APIs, inside the UI package.

The documentation site uses the actual library components, not replicas, and defaults to the same font stack as installed components. A font selector demonstrates shared typography and compact-label alignment across five font choices.

Compact interactive groups use 4px gaps. Inputs and textareas avoid prominent ordinary focus borders and rings, with theme-aware field feedback and red invalid states; inputs accept optional decorative icons. Keep documentation focused on practical examples rather than redundant promotional labels.

The Switch defaults to a 44×24px pill track with a 20px thumb, equal 2px insets and 20px travel. Small and large sizes scale the same shape. Original Soft Surface neutral colors and reduced-motion support are provided by theme tokens.

Tabs defaults to a raised segmented design and supports line/ghost variants, independent indicators and selection backgrounds, optional icons and both orientations. Drawers slide from any side and dismiss via backdrop, Escape or custom actions; dialog actions have configurable alignment. Accordions expand and collapse smoothly without hover backgrounds.

Select reuses Dropdown's custom menu and retains native form submission and required validation. Calendar month/year controls use Dropdown directly. Questionnaire reuses choice controls. Toggle and ToggleGroup use consistent pressed surfaces and compact spacing. Separator supports horizontal and vertical layouts. Custom floating overlays share collision-aware positioning and use native popovers where supported, keeping nested controls above the active dialog without arbitrary stacking values.

Variants change appearance without duplicating semantics or state logic. Fields share default, outline and ghost styles; surfaces, badges, tables, alerts and other components expose purposeful variations using the same tokens. Use actual docs customization previews to choose variants before adding application styles. Calendar remains independent of its surface, with compact day geometry and optional multiple months. Scrollbars are 4px in Blink/WebKit with square ends, transparent tracks and rounded outer clipping surfaces.

Markdown keeps reading content flat and uses shared typography, semantic color, elevation and controls. Code, media and structured content use the existing surfaces; syntax highlighting and diagrams respect the current theme. Tables and code scroll when needed. Rich directives reuse the original SoftSurfaceUI components and do not execute untrusted code. See [Markdown](MARKDOWN.md).
