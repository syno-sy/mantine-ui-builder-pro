import type { DropTarget } from "../types";

export const DND = {
  palettePrefix: "palette:",
  nodePrefix: "node:",
  dropPrefix: "drop:" // drop:<parentId>:<index>
};

export function paletteId(type: string) {
  return `${DND.palettePrefix}${type}`;
}

export function nodeDndId(id: string) {
  return `${DND.nodePrefix}${id}`;
}

export function dropId(parentId: string, index: number) {
  return `${DND.dropPrefix}${parentId}:${index}`;
}

export function parseActive(id: string):
  | { kind: "palette"; type: string }
  | { kind: "node"; id: string }
  | null {
  if (id.startsWith(DND.palettePrefix)) return { kind: "palette", type: id.slice(DND.palettePrefix.length) };
  if (id.startsWith(DND.nodePrefix)) return { kind: "node", id: id.slice(DND.nodePrefix.length) };
  return null;
}

export function parseDrop(id: string): DropTarget | null {
  if (!id.startsWith(DND.dropPrefix)) return null;
  const rest = id.slice(DND.dropPrefix.length);
  const [parentId, indexStr] = rest.split(":");
  const index = Number(indexStr);
  if (!parentId || !Number.isFinite(index)) return null;
  return { parentId, index };
}
