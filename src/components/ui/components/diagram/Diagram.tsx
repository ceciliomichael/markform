"use client";
import "../../utilities/focusModality";
import { useEffect, useMemo, useRef, useState } from "react";
import { Card } from "../card/Card";
import { Dialog } from "../dialog/Dialog";
import { Alert } from "../alert/Alert";
import { Button } from "../button/Button";
import { cx } from "../../utilities/classes";
import { useMergedRef } from "../../utilities/useMergedRef";
import type { ElementProps } from "../../utilities/types";
import { parseDiagram } from "./parser/parseDiagram";
import { validateData } from "./parser/validation";
import { createTextMetrics } from "./layout/textMetrics";
import { layoutGraph } from "./layout/graphLayout";
import { layoutSequence } from "./layout/sequenceLayout";
import { DiagramViewport } from "./viewer/DiagramViewport";
import type { ZoomMode } from "./viewer/viewportGeometry";
import { DiagramToolbar } from "./DiagramToolbar";
import { DiagramSaveDialog, timestampedImageFilename } from "./DiagramSaveDialog";
import { copyDiagramImage, saveDiagramImage } from "./utilities/exportSvg";
import type { DiagramData, DiagramLayout, DiagramTextMetrics } from "./types";
import {
  isExtendedKind,
  type ExtendedChartKind,
} from "../charts/internal/chartModels";
import s from "./Diagram.module.css";

export type DiagramProps = Omit<ElementProps<"div">, "children"> & {
  title?: string;
  showSource?: boolean;
  chartOptions?: {
    kind: "xy" | "pie" | "gantt" | ExtendedChartKind;
    palette?: readonly string[];
    taskColors?: DiagramData["taskColors"];
  };
} & ({ source: string; data?: never } | { data: DiagramData; source?: never });
function useMetrics(root: React.RefObject<HTMLDivElement | null>) {
  const [font, setFont] = useState({
    family: "system-ui, sans-serif",
    size: 13,
    version: 0,
    ready: false,
  });
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    let active = true;
    function sync(force = false) {
      if (!active || !element) return;
      const style = getComputedStyle(element);
      const family = style.fontFamily;
      const size =
        Number.parseFloat(style.getPropertyValue("--ss-font-size-control")) ||
        13;
      setFont((previous) =>
        previous.ready &&
        previous.family === family &&
        previous.size === size &&
        !force
          ? previous
          : {
              family,
              size,
              version: previous.version + (force ? 1 : 0),
              ready: true,
            },
      );
    }
    sync();
    const observer = new MutationObserver(() => sync());
    for (
      let node: HTMLElement | null = element;
      node;
      node = node.parentElement
    )
      observer.observe(node, {
        attributes: true,
        attributeFilter: ["class", "style", "data-theme"],
      });
    const loaded = () => sync(true);
    document.fonts?.ready.then(loaded);
    document.fonts?.addEventListener("loadingdone", loaded);
    return () => {
      active = false;
      observer.disconnect();
      document.fonts?.removeEventListener("loadingdone", loaded);
    };
  }, [root]);
  return useMemo(
    () => createTextMetrics(font.family, font.size, font.ready),
    [font],
  );
}
export interface DiagramSourceProps
  extends Omit<ElementProps<"div">, "children"> {
  source: string;
}
export function DiagramSource({
  source,
  className,
  ...props
}: DiagramSourceProps) {
  const [status, setStatus] = useState("Copy source");
  return (
    <div {...props} className={cx(s.source, className)}>
      <div className={s.sourceHeader}>
        <span>Diagram source</span>
        <Button
          size="sm"
          variant="ghost"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(source);
              setStatus("Copied");
            } catch {
              setStatus("Copy unavailable");
            }
          }}
        >
          {status}
        </Button>
      </div>
      <pre tabIndex={0}>
        <code>{source}</code>
      </pre>
    </div>
  );
}
export function Diagram({
  source,
  data,
  title,
  showSource = true,
  chartOptions,
  className,
  ref,
  ...props
}: DiagramProps) {
  const root = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRef(root, ref);
  const svg = useRef<SVGSVGElement>(null);
  const expandedSvg = useRef<SVGSVGElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [sourceView, setSourceView] = useState(false);
  const [zoom, setZoom] = useState<ZoomMode>("auto");
  const [resolvedZoom, setResolvedZoom] = useState(1);
  const [resetKey, setResetKey] = useState(0);
  const [expandedZoom, setExpandedZoom] = useState<ZoomMode>("fit");
  const [expandedResolvedZoom, setExpandedResolvedZoom] = useState(1);
  const [expandedResetKey, setExpandedResetKey] = useState(0);
  const [saveRequest, setSaveRequest] = useState<{ expanded: boolean; filename: string } | null>(null);
  const metrics = useMetrics(root);
  const result = useMemo(() => {
    try {
      let model = data ? validateData(data) : parseDiagram(source ?? "");
      if (chartOptions) {
        if (model.kind !== chartOptions.kind)
          throw new Error("Expected " + chartOptions.kind + " chart source.");
        if (model.chart && chartOptions.palette)
          model = {
            ...model,
            chart: { ...model.chart, palette: chartOptions.palette },
          };
        if (model.extendedChart && chartOptions.palette)
          model = {
            ...model,
            extendedChart: {
              ...model.extendedChart,
              palette: chartOptions.palette,
            },
          };
        if (chartOptions.taskColors)
          model = {
            ...model,
            taskColors: {
              sections: {
                ...model.taskColors?.sections,
                ...chartOptions.taskColors.sections,
              },
              statuses: {
                ...model.taskColors?.statuses,
                ...chartOptions.taskColors.statuses,
              },
            },
          };
        validateData(model);
      }
      let layout: DiagramLayout | undefined;
      if (model.kind === "sequence") layout = layoutSequence(model, metrics);
      else if (
        !isExtendedKind(model.kind) &&
        !["gantt", "pie", "xy"].includes(model.kind ?? "flowchart")
      )
        layout = layoutGraph(model, metrics);
      return { model, layout, error: undefined };
    } catch (error) {
      return {
        model: undefined,
        layout: undefined,
        error: error instanceof Error ? error.message : "Invalid diagram.",
      };
    }
  }, [source, data, metrics, chartOptions]);
  const effectiveTitle = result.model?.title ?? title ?? "Diagram";
  const sourceText =
    source ??
    (data?.extendedChart
      ? data.extendedChart.kind +
        "Chart\n" +
        JSON.stringify(
          {
            data: data.extendedChart.data,
            palette: data.extendedChart.palette,
            title: data.title,
          },
          null,
          2,
        )
      : JSON.stringify(data, null, 2));
  async function exportImage(isExpanded: boolean) {
    const element = isExpanded ? expandedSvg.current : svg.current;
    if (!element) throw new Error("Diagram unavailable.");
    await copyDiagramImage(element);
  }
  function viewer(isExpanded = false) {
    if (!result.model)
      return (
        <Alert title="Unable to render diagram" tone="warning" role="note">
          {result.error}
        </Alert>
      );
    return (
      <DiagramViewport
        data={result.model}
        layout={result.layout}
        metrics={metrics}
        title={effectiveTitle}
        zoom={isExpanded ? expandedZoom : zoom}
        onZoomChange={isExpanded ? setExpandedZoom : setZoom}
        onResolvedZoom={isExpanded ? setExpandedResolvedZoom : setResolvedZoom}
        resetKey={isExpanded ? expandedResetKey : resetKey}
        svgRef={isExpanded ? expandedSvg : svg}
        active={isExpanded ? expanded : !expanded && !sourceView}
        hidden={!isExpanded && sourceView}
      />
    );
  }
  function toolbar(isExpanded = false) {
    const changeZoom = isExpanded ? setExpandedZoom : setZoom;
    const recenter = isExpanded ? setExpandedResetKey : setResetKey;
    return (
      <DiagramToolbar
        zoom={isExpanded ? expandedResolvedZoom : resolvedZoom}
        onZoomChange={changeZoom}
        onFit={() => {
          changeZoom("fit");
          recenter((value) => value + 1);
        }}
        onExport={() => exportImage(isExpanded)}
        onSave={() => setSaveRequest({ expanded: isExpanded, filename: timestampedImageFilename(result.model?.kind) })}
        onClose={isExpanded ? () => setExpanded(false) : undefined}
        onExpand={
          isExpanded
            ? undefined
            : () => {
                setSourceView(false);
                setExpandedZoom("fit");
                setExpandedResolvedZoom(1);
                setExpandedResetKey((value) => value + 1);
                setExpanded(true);
              }
        }
        onSource={
          !isExpanded && showSource
            ? () => setSourceView((value) => !value)
            : undefined
        }
        showingSource={sourceView}
        disabled={!result.model || sourceView}
      />
    );
  }
  return (
    <Card {...props} ref={mergedRef} className={cx(s.diagram, className)}>
      <div className={s.header}>
        <strong>{effectiveTitle}</strong>
        {toolbar()}
      </div>
      {sourceView && <DiagramSource source={sourceText} />}
      {(result.model || !sourceView) && viewer()}
      <Dialog
        title={effectiveTitle}
        hideClose
        size="full"
        className={s.expandedDialog}
        open={expanded}
        onOpenChange={setExpanded}
      >
        {expanded && (
          <div className={s.expanded}>
            {toolbar(true)}
            {viewer(true)}
          </div>
        )}
      </Dialog>
      <DiagramSaveDialog
        filename={saveRequest?.filename ?? null}
        onClose={() => setSaveRequest(null)}
        onSave={async (filename) => {
          const element = saveRequest?.expanded ? expandedSvg.current : svg.current;
          if (!element) throw new Error("Diagram unavailable.");
          await saveDiagramImage(element, filename);
        }}
      />
    </Card>
  );
}
export type DiagramPreviewProps = DiagramProps;
export function DiagramPreview(props: DiagramPreviewProps) {
  return <Diagram {...props} />;
}
export type {
  DiagramData,
  DiagramStyle,
  DiagramNodeData,
  DiagramEdgeData,
  DiagramGroupData,
  DiagramLayout,
  DiagramTextMetrics,
  NodeType,
  Direction,
} from "./types";
export { parseDiagram } from "./parser/parseDiagram";
export { layoutGraph } from "./layout/graphLayout";
export { createTextMetrics } from "./layout/textMetrics";
export * from "./DiagramCanvas";
export * from "./DiagramToolbar";
export * from "./nodes/DiagramNode";
export * from "./nodes/FlowchartNodes";
export * from "./nodes/UMLNodes";
export * from "./nodes/DiagramGroup";
export * from "./edges/DiagramEdge";
export * from "./edges/DiagramEdgeLabel";
