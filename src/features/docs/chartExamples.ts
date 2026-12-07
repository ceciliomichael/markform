import type {
  ExtendedChartDataMap,
  ExtendedChartKind,
} from "@/components/ui/components/charts/internal/chartModels";

const chartData = {
  area: {
    labels: ["Jan", "Feb", "Mar", "Apr"],
    series: [
      { name: "Revenue", values: [30, 52, 45, 76] },
      { name: "Target", values: [25, 45, 60, 75] },
    ],
  },
  donut: [
    { label: "Complete", value: 42 },
    { label: "Active", value: 28 },
    { label: "Planned", value: 30 },
  ],
  scatter: {
    series: [
      {
        name: "Campaign A",
        points: [
          { x: 1, y: 4 },
          { x: 3, y: 8 },
          { x: 5, y: 7 },
          { x: 8, y: 16 },
        ],
      },
    ],
  },
  radar: {
    labels: ["Speed", "Reliability", "Cost", "Quality", "Coverage"],
    max: 100,
    series: [{ name: "Product A", values: [85, 92, 60, 76, 88] }],
  },
  histogram: {
    values: [12, 14, 15, 15, 16, 18, 18, 19, 20, 21, 24, 28, 30],
    bins: 5,
  },
  heatmap: {
    rows: ["Monday", "Tuesday", "Wednesday"],
    columns: ["09:00", "11:00", "13:00"],
    values: [
      [12, 25, 16],
      [20, 29, 33],
      [18, 35, 42],
    ],
  },
  boxplot: [
    { label: "Team A", values: [12, 14, 15, 16, 17, 18, 19, 21, 37] },
    { label: "Team B", values: [8, 10, 11, 13, 14, 16, 18, 19] },
  ],
  funnel: [
    { label: "Visitors", value: 1000 },
    { label: "Sign-ups", value: 420 },
    { label: "Trials", value: 210 },
    { label: "Customers", value: 86 },
  ],
  waterfall: [
    { label: "Opening", value: 100 },
    { label: "Sales", value: 55 },
    { label: "Costs", value: -28 },
    { label: "Refunds", value: -12 },
  ],
  treemap: [
    {
      label: "Engineering",
      children: [
        { label: "Platform", value: 32 },
        { label: "Product", value: 24 },
      ],
    },
    { label: "Operations", value: 20 },
    { label: "Sales", value: 12 },
  ],
  bubble: {
    series: [
      {
        name: "Markets",
        points: [
          { x: 10, y: 25, size: 8, label: "North" },
          { x: 25, y: 40, size: 32, label: "South" },
          { x: 48, y: 52, size: 50, label: "East" },
        ],
      },
    ],
  },
  gauge: { label: "Target attainment", value: 78, min: 0, max: 100 },
} satisfies ExtendedChartDataMap;

const notes: Record<ExtendedChartKind, string> = {
  area: "Supply `labels` and a `series` array. Each series has a `name` and a `values` array with one number per label.",
  donut:
    "Supply an array of objects with `label` and nonnegative `value`. At least one value must be positive.",
  scatter:
    "Supply a `series` array of named groups. Each group has `points` containing numeric `x` and `y` coordinates and optional labels.",
  radar:
    "Use 3 to 16 `labels`, named series of matching nonnegative values, and an optional positive `max` axis bound.",
  histogram:
    "Provide raw numeric `values` and optionally a `bins` count. The renderer calculates the frequencies.",
  heatmap:
    "Provide `rows`, `columns`, and a rectangular `values` matrix. Every matrix row must match the number of columns.",
  boxplot:
    "Supply groups with a `label` and a numeric `values` array. Quartiles and distribution marks are calculated from the observations.",
  funnel:
    "Supply ordered stages with a `label` and nonnegative `value`. A stage order should follow your actual conversion process.",
  waterfall:
    "Supply ordered items with a `label` and numeric `value`. Positive and negative values represent increments and decrements.",
  treemap:
    "Supply an array of labeled items. Leaf items have a positive `value`; parent items contain `children`.",
  bubble:
    "Supply named `series` with `points` containing numeric `x`, `y`, and positive `size`, plus an optional `label`.",
  gauge:
    "Provide a numeric `value`, optional `label`, and optional `min` and `max` range. The value must be inside the range.",
};

export function extendedChartExample(kind: ExtendedChartKind) {
  return {
    source:
      kind +
      "Chart\n" +
      JSON.stringify(
        { data: chartData[kind], palette: ["#527dad", "#4f947b", "#b48746"] },
        null,
        2,
      ),
    syntax:
      notes[kind] +
      "\n\nWrite the chart header on its own line, followed by a valid JSON object. Its required `data` field holds the chart data; optional `title` and `palette` fields customize presentation. Use opaque hexadecimal colors for the palette and supported per-item or per-series color overrides.",
  };
}
