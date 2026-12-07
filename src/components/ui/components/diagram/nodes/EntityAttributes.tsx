import type { DiagramTextMetrics, PositionedNode } from "../types";
import { entityMetrics } from "../layout/textMetrics";
import s from "../Diagram.module.css";

export function EntityAttributes({
  node,
  metrics,
}: {
  node: PositionedNode;
  metrics: DiagramTextMetrics;
}) {
  const table = entityMetrics(node.node, metrics);
  const { width } = node;
  let y = table.headerHeight + 6;
  function text(
    lines: readonly string[],
    x: number,
    centerY: number,
    weight: number,
    align: "start" | "middle",
    className: string,
  ) {
    return (
      <text
        x={x}
        textAnchor={align}
        fontSize={metrics.fontSize}
        fontWeight={weight}
        className={className}
        style={{ fill: node.node.style?.color }}
      >
        {lines.map((line, index) => (
          <tspan
            key={index}
            x={x}
            y={
              centerY +
              (index - (lines.length - 1) / 2) * metrics.lineHeight +
              metrics.baseline(line, weight)
            }
          >
            {line}
          </tspan>
        ))}
      </text>
    );
  }
  return (
    <g data-entity-attributes="">
      {text(
        table.header,
        width / 2,
        table.headerHeight / 2,
        600,
        "middle",
        s.label,
      )}
      {table.rows.length > 0 && (
        <path className={s.divider} d={`M0 ${table.headerHeight}H${width}`} />
      )}
      {table.rows.map((row, index) => {
        const center = y + table.heights[index] / 2;
        y += table.heights[index];
        let keyX = width - 12 - table.keyWidth;
        return (
          <g key={index} data-entity-row="">
            {text(row.type, 12, center, 400, "start", s.mutedText)}
            {text(
              row.field,
              12 + table.typeWidth + (table.typeWidth ? 12 : 0),
              center,
              400,
              "start",
              s.label,
            )}
            {row.keys.map((key, i) => {
              const w = metrics.width(key, 600) + 8;
              const x = keyX;
              keyX += w + 4;
              return (
                <g key={i} data-entity-key={key}>
                  <rect
                    x={x}
                    y={center - 8}
                    width={w}
                    height={16}
                    rx={3}
                    className={s.badge}
                  />
                  {text([key], x + w / 2, center, 600, "middle", s.label)}
                </g>
              );
            })}
          </g>
        );
      })}
    </g>
  );
}
