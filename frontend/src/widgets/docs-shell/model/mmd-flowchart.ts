/** A flowchart as the visual editor sees it; it is read from and written back to Mermaid source. */

export const FLOW_DIRECTIONS = ["TD", "LR", "BT", "RL"] as const;
export type FlowDirection = (typeof FLOW_DIRECTIONS)[number];

export const FLOW_SHAPES = ["rectangle", "rounded", "stadium", "decision", "circle", "database", "subroutine", "hexagon", "parallelogram"] as const;
export type FlowShape = (typeof FLOW_SHAPES)[number];

export const FLOW_LINES = ["arrow", "open", "dotted", "thick"] as const;
export type FlowLine = (typeof FLOW_LINES)[number];

export interface FlowNode {
  id: string;
  label: string;
  shape: FlowShape;
  /** Id of the group that holds the node. */
  group?: string;
}

export interface FlowEdge {
  from: string;
  to: string;
  line: FlowLine;
  label?: string;
}

export interface FlowGroup {
  id: string;
  title: string;
  direction?: FlowDirection;
}

export interface Flowchart {
  direction: FlowDirection;
  nodes: FlowNode[];
  edges: FlowEdge[];
  groups: FlowGroup[];
  /** Styling statements kept as written. */
  extras: string[];
}

/** Opening and closing marks of every shape; longer openings come first so they are tried first. */
const SHAPE_MARKS: ReadonlyArray<readonly [shape: FlowShape, open: string, close: string]> = [
  ["stadium", "([", "])"],
  ["subroutine", "[[", "]]"],
  ["database", "[(", ")]"],
  ["circle", "((", "))"],
  ["hexagon", "{{", "}}"],
  ["parallelogram", "[/", "/]"],
  ["rectangle", "[", "]"],
  ["rounded", "(", ")"],
  ["decision", "{", "}"],
];

const LINE_MARKS: Readonly<Record<FlowLine, string>> = { arrow: "-->", open: "---", dotted: "-.->", thick: "==>" };

/** Links written with their text in the middle, such as `-- yes -->`: what opens them and what closes them. */
const LINKS_WITH_TEXT: ReadonlyArray<readonly [line: FlowLine, open: string, close: string]> = [
  ["dotted", "-.", ".->"],
  ["thick", "==", "==>"],
  ["arrow", "--", "-->"],
  ["open", "--", "---"],
];
/** Characters links are drawn with; a text never ends in one of them. */
const LINK_CHARACTERS = "-=.";

const PLAIN_LINKS: ReadonlyArray<readonly [line: FlowLine, pattern: RegExp]> = [
  ["dotted", /^-\.+->/],
  ["thick", /^={2,}>/],
  ["arrow", /^-{2,}>/],
  ["open", /^-{3,}/],
];

const HEADER = /^(?:flowchart|graph)(?:\s+(TD|TB|LR|RL|BT))?\s*;?$/;
const NODE_ID = /^\w[\w-]*/;
const PIPE_TEXT = /^\|([^|]*)\|/;
const SUBGRAPH = "subgraph ";
const GROUP_DIRECTION = /^direction\s+(TD|TB|LR|RL|BT)$/;
const EXTRA_STATEMENT = /^(?:classDef|class|style|linkStyle|click)\s/;
const QUOTE_ENTITY = "#quot;";

function toDirection(value: string | undefined): FlowDirection {
  return value === undefined || value === "TB" ? "TD" : (value as FlowDirection);
}

function unquote(text: string): string {
  const trimmed = text.trim();
  const inner = trimmed.length >= 2 && trimmed.startsWith('"') && trimmed.endsWith('"') ? trimmed.slice(1, -1) : trimmed;
  return inner.split(QUOTE_ENTITY).join('"');
}

function quote(text: string): string {
  return `"${text.split('"').join(QUOTE_ENTITY)}"`;
}

interface NodeRef {
  id: string;
  label?: string;
  shape?: FlowShape;
  rest: string;
}

/** Where the text of a shape ends: after the closing quote when it is quoted, so brackets inside the text are kept. */
function shapeTextEnd(text: string, close: string): number {
  if (!text.startsWith('"')) return text.indexOf(close);
  const quoteEnd = text.indexOf('"', 1);
  return quoteEnd > 0 && text.startsWith(close, quoteEnd + 1) ? quoteEnd + 1 : -1;
}

function readNodeRef(text: string): NodeRef | null {
  const id = NODE_ID.exec(text)?.[0];
  if (!id) return null;
  const after = text.slice(id.length);
  for (const [shape, open, close] of SHAPE_MARKS) {
    if (!after.startsWith(open)) continue;
    const body = after.slice(open.length);
    const end = shapeTextEnd(body, close);
    if (end < 0) return null;
    return { id, shape, label: unquote(body.slice(0, end)), rest: body.slice(end + close.length) };
  }
  return { id, rest: after };
}

interface Link {
  line: FlowLine;
  label?: string;
  rest: string;
}

/** Reads a link with its text in the middle; of the links that fit, the one that closes first. */
function readLinkWithText(text: string): Link | null {
  let found: (Link & { end: number }) | null = null;
  for (const [line, open, close] of LINKS_WITH_TEXT) {
    if (!text.startsWith(open) || text.charAt(open.length).trim() !== "") continue;
    const end = text.indexOf(close, open.length + 1);
    if (end < 0 || (found && found.end <= end)) continue;
    found = { line, label: text.slice(open.length, end).trim(), rest: text.slice(end + close.length), end };
  }
  // Longer links, such as `--->`, are left to the source text.
  if (!found?.label || LINK_CHARACTERS.includes(found.label.at(-1) ?? "") || LINK_CHARACTERS.includes(found.rest.charAt(0)) || found.rest.startsWith(">")) return null;
  return { line: found.line, label: unquote(found.label), rest: found.rest };
}

function readLink(text: string): Link | null {
  const withText = readLinkWithText(text);
  if (withText) return withText;
  for (const [line, pattern] of PLAIN_LINKS) {
    const match = pattern.exec(text);
    if (!match) continue;
    const rest = text.slice(match[0].length).trimStart();
    const piped = PIPE_TEXT.exec(rest);
    return piped ? { line, label: unquote(piped[1]), rest: rest.slice(piped[0].length) } : { line, rest };
  }
  return null;
}

function readGroupHeader(text: string, count: number): FlowGroup {
  const ref = readNodeRef(text);
  if (ref?.label !== undefined && ref.rest.trim() === "") return { id: ref.id, title: ref.label };
  const title = unquote(text);
  return { id: ref?.rest === "" ? ref.id : `group${count + 1}`, title };
}

class FlowchartReader {
  readonly chart: Flowchart = { direction: "TD", nodes: [], edges: [], groups: [], extras: [] };
  private readonly nodes = new Map<string, FlowNode>();
  private group: FlowGroup | undefined;

  /** Reads one statement; false when the editor does not cover it. */
  read(statement: string): boolean {
    if (statement.startsWith(SUBGRAPH)) return this.openGroup(statement.slice(SUBGRAPH.length));
    if (statement === "end") return this.closeGroup();
    const direction = GROUP_DIRECTION.exec(statement);
    if (direction) return this.setGroupDirection(toDirection(direction[1]));
    if (EXTRA_STATEMENT.test(statement)) {
      this.chart.extras.push(statement);
      return true;
    }
    return this.readChain(statement);
  }

  get open(): boolean {
    return this.group !== undefined;
  }

  private openGroup(header: string): boolean {
    if (this.group) return false;
    this.group = readGroupHeader(header.trim(), this.chart.groups.length);
    this.chart.groups.push(this.group);
    return true;
  }

  private closeGroup(): boolean {
    if (!this.group) return false;
    this.group = undefined;
    return true;
  }

  private setGroupDirection(direction: FlowDirection): boolean {
    if (!this.group) return false;
    this.group.direction = direction;
    return true;
  }

  private touch(ref: NodeRef): void {
    let node = this.nodes.get(ref.id);
    if (!node) {
      node = { id: ref.id, label: ref.id, shape: "rectangle" };
      this.nodes.set(ref.id, node);
      this.chart.nodes.push(node);
    }
    if (ref.label !== undefined && ref.shape) {
      node.label = ref.label;
      node.shape = ref.shape;
    }
    if (this.group && !node.group) node.group = this.group.id;
  }

  private readChain(statement: string): boolean {
    let ref = readNodeRef(statement);
    if (!ref) return false;
    this.touch(ref);
    let rest = ref.rest.trim();
    while (rest !== "" && rest !== ";") {
      const link = readLink(rest);
      const next = link && readNodeRef(link.rest.trim());
      if (!link || !next) return false;
      this.touch(next);
      this.chart.edges.push({ from: ref.id, to: next.id, line: link.line, ...(link.label ? { label: link.label } : {}) });
      ref = next;
      rest = next.rest.trim();
    }
    return true;
  }
}

/**
 * Reads a flowchart from Mermaid source. Returns null when the source is not a
 * flowchart or uses syntax the visual editor does not cover, so the caller
 * falls back to editing the text.
 */
export function parseFlowchart(source: string): Flowchart | null {
  const statements = source.split(/\r?\n/).map((line) => line.trim()).filter((line) => line !== "" && !line.startsWith("%%"));
  const header = HEADER.exec(statements[0] ?? "");
  if (!header) return null;
  const reader = new FlowchartReader();
  reader.chart.direction = toDirection(header[1]);
  for (const statement of statements.slice(1)) {
    if (!reader.read(statement)) return null;
  }
  return reader.open ? null : reader.chart;
}

function nodeSource(node: FlowNode): string {
  const [, open, close] = SHAPE_MARKS.find(([shape]) => shape === node.shape) ?? SHAPE_MARKS[6];
  return `${node.id}${open}${quote(node.label)}${close}`;
}

function edgeSource(edge: FlowEdge): string {
  const label = edge.label?.trim();
  const text = label ? `|${quote(label)}|` : "";
  return `${edge.from} ${LINE_MARKS[edge.line]}${text} ${edge.to}`;
}

/** Writes the flowchart as Mermaid source. */
export function serializeFlowchart(chart: Flowchart): string {
  const lines = [`flowchart ${chart.direction}`];
  for (const group of chart.groups) {
    lines.push(`  subgraph ${group.id}[${quote(group.title)}]`);
    if (group.direction) lines.push(`    direction ${group.direction}`);
    for (const node of chart.nodes.filter((item) => item.group === group.id)) lines.push(`    ${nodeSource(node)}`);
    lines.push("  end");
  }
  const groupIds = new Set(chart.groups.map((group) => group.id));
  for (const node of chart.nodes.filter((item) => !item.group || !groupIds.has(item.group))) lines.push(`  ${nodeSource(node)}`);
  for (const edge of chart.edges) lines.push(`  ${edgeSource(edge)}`);
  for (const extra of chart.extras) lines.push(`  ${extra}`);
  return `${lines.join("\n")}\n`;
}

export function emptyFlowchart(): Flowchart {
  return { direction: "TD", nodes: [], edges: [], groups: [], extras: [] };
}

/** The first of `prefix1`, `prefix2`… that no item uses. */
function nextId(prefix: string, used: ReadonlyArray<{ id: string }>): string {
  const ids = new Set(used.map((item) => item.id));
  let index = used.length + 1;
  while (ids.has(`${prefix}${index}`)) index += 1;
  return `${prefix}${index}`;
}

/** Adds a node at the end; a rectangle outside any group unless `options` say otherwise. */
export function addNode(chart: Flowchart, label: string, options: Readonly<{ shape?: FlowShape; group?: string }> = {}): Flowchart {
  const { shape = "rectangle", group } = options;
  const node: FlowNode = { id: nextId("step", chart.nodes), label, shape, ...(group ? { group } : {}) };
  return { ...chart, nodes: [...chart.nodes, node] };
}

/** Adds an arrow from one node to another. */
export function connectNodes(chart: Flowchart, from: string, to: string): Flowchart {
  if (chart.edges.some((edge) => edge.from === from && edge.to === to)) return chart;
  return { ...chart, edges: [...chart.edges, { from, to, line: "arrow" }] };
}

export function updateNode(chart: Flowchart, id: string, change: Partial<Omit<FlowNode, "id">>): Flowchart {
  return { ...chart, nodes: chart.nodes.map((node) => (node.id === id ? { ...node, ...change } : node)) };
}

/** Removes the node and every connection that starts or ends in it. */
export function removeNode(chart: Flowchart, id: string): Flowchart {
  return {
    ...chart,
    nodes: chart.nodes.filter((node) => node.id !== id),
    edges: chart.edges.filter((edge) => edge.from !== id && edge.to !== id),
  };
}

/** Connects the last two nodes, or the only node to itself; nothing when there is no node. */
export function addEdge(chart: Flowchart): Flowchart {
  const last = chart.nodes.at(-1);
  if (!last) return chart;
  const from = chart.nodes.at(-2) ?? last;
  return { ...chart, edges: [...chart.edges, { from: from.id, to: last.id, line: "arrow" }] };
}

export function updateEdge(chart: Flowchart, index: number, change: Partial<FlowEdge>): Flowchart {
  return { ...chart, edges: chart.edges.map((edge, position) => (position === index ? { ...edge, ...change } : edge)) };
}

export function removeEdge(chart: Flowchart, index: number): Flowchart {
  return { ...chart, edges: chart.edges.filter((_edge, position) => position !== index) };
}

export function addGroup(chart: Flowchart, title: string): Flowchart {
  return { ...chart, groups: [...chart.groups, { id: nextId("group", chart.groups), title }] };
}

export function updateGroup(chart: Flowchart, id: string, title: string): Flowchart {
  return { ...chart, groups: chart.groups.map((group) => (group.id === id ? { ...group, title } : group)) };
}

/** Removes the group; its nodes stay in the diagram, outside any group. */
export function removeGroup(chart: Flowchart, id: string): Flowchart {
  return {
    ...chart,
    groups: chart.groups.filter((group) => group.id !== id),
    nodes: chart.nodes.map((node) => {
      if (node.group !== id) return node;
      const { group: _group, ...rest } = node;
      return rest;
    }),
  };
}
