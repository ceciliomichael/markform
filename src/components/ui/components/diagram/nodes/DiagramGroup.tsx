import type { ElementProps } from "../../../utilities/types";
import type {
  DiagramKind,
  DiagramTextMetrics,
  PositionedGroup,
} from "../types";
import { DiagramText } from "./DiagramNode";
import { groupTextLines, groupHeaderHeight } from "../layout/textMetrics";
import s from "../Diagram.module.css";
export interface DiagramGroupProps extends ElementProps<"g", "children"> {
  group: PositionedGroup;
  metrics: DiagramTextMetrics;
  kind?: DiagramKind;
}
export function DiagramGroup({
  group,
  metrics,
  kind,
  ...props
}: DiagramGroupProps) {
  const lines = groupTextLines(group.group, metrics);
  const deployment = group.group.kind && group.group.kind !== "partition";
  const partition = group.group.kind === "partition";
  const headerHeight =
    group.headerHeight ?? groupHeaderHeight(group.group, metrics);
  return (
    <g
      {...props}
      transform={`translate(${group.x} ${group.y})`}
      data-group-id={group.group.id}
      data-group-kind={group.group.kind}
    >
      {deployment ? (
        <>
          <path
            className={s.group}
            d={`M0 12L12 0H${group.width}V${group.height - 12}L${group.width - 12} ${group.height}H0Z`}
          />
          <path
            className={s.divider}
            d={`M0 12H${group.width - 12}L${group.width} 0M${group.width - 12} 12V${group.height}`}
          />
        </>
      ) : (
        <rect className={s.group} width={group.width} height={group.height} />
      )}
      {(partition || kind === "state") && (
        <path className={s.divider} d={`M0 ${headerHeight}H${group.width}`} />
      )}
      <DiagramText
        lines={lines}
        centerX={group.labelX ?? (group.width - (deployment ? 12 : 0)) / 2}
        centerY={
          partition
            ? headerHeight / 2
            : (lines.length * metrics.lineHeight) / 2 + (deployment ? 14 : 10)
        }
        metrics={metrics}
        weight={600}
      />
    </g>
  );
}
