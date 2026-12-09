import type {
  DiagramData,
  DiagramTextMetrics,
  Direction,
  PositionedNode,
} from "../types";
import { relationshipRun } from "./edgeLabelLayout";
import { sizeNode } from "./textMetrics";

/** Separate persistent storage from the main horizontal data-flow ranks. */
export function layoutDataFlowNodes(
  data: DiagramData,
  metrics: DiagramTextMetrics,
  direction: Direction,
) {
  const nodes = data.nodes.map((node) => ({
    node,
    ...sizeNode(node, metrics),
    x: 0,
    y: 0,
  }));
  const processes = nodes.filter((n) => n.node.type === "dfd-process");
  const externals = nodes.filter((n) => n.node.type === "dfd-external");
  const stores = nodes.filter((n) => n.node.type === "dfd-store");
  const byId = new Map(nodes.map((n) => [n.node.id, n]));
  const adjacent = new Map(
    processes.map((n) => [n.node.id, new Set<string>()]),
  );
  // Process identifiers break ties, not the authored direction of any flow.
  processes.sort(
    (a, b) =>
      (a.node.number ?? "").localeCompare(b.node.number ?? "", undefined, {
        numeric: true,
      }) || a.node.id.localeCompare(b.node.id),
  );
  for (const edge of data.edges) {
    if (adjacent.has(edge.from) && adjacent.has(edge.to))
      adjacent.get(edge.from)!.add(edge.to);
  }
  // Storage-mediated flows also guide placement, without adding visible edges.
  for (const store of stores) {
    const writers = data.edges.filter(
      (e) => e.to === store.node.id && adjacent.has(e.from),
    );
    const readers = data.edges.filter(
      (e) => e.from === store.node.id && adjacent.has(e.to),
    );
    for (const writer of writers) {
      for (const reader of readers) {
        if (writer.from !== reader.to)
          adjacent.get(writer.from)!.add(reader.to);
      }
    }
  }
  const visited = new Set<string>();
  const active = new Set<string>();
  const order: string[] = [];
  const forward = new Map(processes.map((n) => [n.node.id, [] as string[]]));
  function visit(id: string) {
    if (visited.has(id)) return;
    visited.add(id);
    active.add(id);
    for (const next of adjacent.get(id) ?? []) {
      if (active.has(next)) continue;
      forward.get(id)!.push(next);
      visit(next);
    }
    active.delete(id);
    order.push(id);
  }
  for (const process of processes) visit(process.node.id);
  const ranks = new Map(processes.map((n) => [n.node.id, 0]));
  for (const id of order.reverse()) {
    for (const next of forward.get(id) ?? [])
      ranks.set(next, Math.max(ranks.get(next)!, ranks.get(id)! + 1));
  }
  const last = Math.max(0, ...ranks.values());
  const columns: PositionedNode[][] = Array.from(
    { length: last + 3 },
    () => [],
  );
  for (const process of processes)
    columns[ranks.get(process.node.id)! + 1].push(process);
  for (const external of externals) {
    const flows = data.edges.filter(
      (e) => e.from === external.node.id || e.to === external.node.id,
    );
    const inputs = flows.filter((e) => e.from === external.node.id).length;
    const outputs = flows.length - inputs;
    // On a balanced pair, the first authored flow identifies the main side.
    const left =
      inputs > outputs ||
      (inputs === outputs && flows[0]?.to !== external.node.id);
    columns[left ? 0 : last + 2].push(external);
  }
  const occupied = columns.filter((column) => column.length);
  const columnOf = new Map(
    occupied.flatMap((column, index) =>
      column.map((n) => [n.node.id, index] as const),
    ),
  );
  // Give parallel flows sufficient usable face height and label clearance.
  for (const n of [...processes, ...externals]) {
    const peers = new Map<string, number>();
    for (const edge of data.edges) {
      const peer =
        edge.from === n.node.id
          ? edge.to
          : edge.to === n.node.id
            ? edge.from
            : undefined;
      if (!peer || byId.get(peer)?.node.type === "dfd-store") continue;
      peers.set(peer, (peers.get(peer) ?? 0) + 1);
    }
    const lanes = Math.max(1, ...peers.values());
    if (lanes > 1) n.height = Math.max(n.height, 28 + (lanes - 1) * 24);
  }
  const columnHeight = (column: PositionedNode[]) =>
    column.reduce((sum, n) => sum + n.height, 0) +
    Math.max(0, column.length - 1) * 84;
  const mainHeight = Math.max(1, ...occupied.map(columnHeight));
  let x = 0;
  for (const [index, column] of occupied.entries()) {
    const width = Math.max(...column.map((n) => n.width));
    let y = (mainHeight - columnHeight(column)) / 2;
    for (const n of column) {
      n.x = x + (width - n.width) / 2;
      n.y = y;
      y += n.height + 84;
    }
    const gap = Math.max(
      128,
      ...data.edges
        .filter((e) => {
          const from = columnOf.get(e.from),
            to = columnOf.get(e.to);
          return (
            from !== undefined &&
            to !== undefined &&
            Math.min(from, to) <= index &&
            Math.max(from, to) > index
          );
        })
        .map((e) => relationshipRun(e, metrics, true)),
    );
    x += width + (index < occupied.length - 1 ? gap : 0);
  }
  const storeGap = Math.max(
    148,
    ...data.edges
      .filter(
        (e) =>
          byId.get(e.from)?.node.type === "dfd-store" ||
          byId.get(e.to)?.node.type === "dfd-store",
      )
      .map((e) => relationshipRun(e, metrics, true)),
  );
  const preferred = stores
    .map((n) => {
      const related = data.edges.flatMap((e) =>
        e.from === n.node.id
          ? [byId.get(e.to)!]
          : e.to === n.node.id
            ? [byId.get(e.from)!]
            : [],
      );
      const counts = new Map<PositionedNode, number>();
      for (const process of related)
        counts.set(process, (counts.get(process) ?? 0) + 1);
      const anchor = [...counts].sort(
        (a, b) => b[1] - a[1] || a[0].x - b[0].x,
      )[0]?.[0];
      // Preserve the store's natural size. Align it with the process
      // that has the most flows, rather than stretching across columns.
      const center = anchor ? anchor.x + anchor.width / 2 : x / 2;
      return { n, center };
    })
    .sort(
      (a, b) => a.center - b.center || a.n.node.id.localeCompare(b.n.node.id),
    );
  const rows: { right: number; height: number; nodes: PositionedNode[] }[] = [];
  for (const { n, center } of preferred) {
    n.x = center - n.width / 2;
    let row = rows.findIndex((r) => n.x >= r.right + 96);
    if (row < 0) {
      row = rows.length;
      rows.push({ right: -Infinity, height: 0, nodes: [] });
    }
    rows[row].right = n.x + n.width;
    rows[row].height = Math.max(rows[row].height, n.height);
    rows[row].nodes.push(n);
  }
  let storeY = mainHeight + storeGap;
  for (const row of rows) {
    for (const node of row.nodes) node.y = storeY;
    storeY += row.height + storeGap;
  }
  const minX = Math.min(0, ...nodes.map((n) => n.x));
  const width = Math.max(1, ...nodes.map((n) => n.x + n.width)) - minX;
  for (const n of nodes) {
    n.x -= minX;
    if (direction === "RL") n.x = width - n.x - n.width;
  }
  return {
    id: "$root",
    width,
    height: Math.max(1, ...nodes.map((n) => n.y + n.height)),
    nodes,
    groups: [],
  };
}
