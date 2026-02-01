import { create } from "zustand";
import type { NodeId, UINode } from "./types";
import { findNode, insertChild, moveNode, nanoId, removeNode, updateNode } from "./tree";
import { registry } from "./registry";

type Snapshot = {
  root: UINode;
  selectedId: NodeId | null;
};

type BuilderState = {
  root: UINode;
  selectedId: NodeId | null;

  past: Snapshot[];
  future: Snapshot[];

  // actions
  select: (id: NodeId | null) => void;

  addFromPalette: (type: string, parentId: NodeId, index: number) => void;
  moveExisting: (nodeId: NodeId, toParentId: NodeId, toIndex: number) => void;
  updateProps: (id: NodeId, patch: Record<string, any>) => void;
  deleteNode: (id: NodeId) => void;

  setComponentName: (id: NodeId, name: string | null) => void;

  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;

  getSelected: () => UINode | null;
};

function clone<T>(v: T): T {
  return structuredClone(v);
}

function pushHistory(set: any, get: any, next: Partial<Snapshot>) {
  const s = get() as BuilderState;
  const snap: Snapshot = { root: clone(s.root), selectedId: s.selectedId };
  set({
    past: [...s.past, snap],
    future: [],
    ...next
  });
}

const initialRoot: UINode = {
  id: "root",
  type: "Stack",
  props: { gap: "md", p: "md" },
  children: [
    { id: "t1", type: "Text", props: { children: "Drag components from the left", size: "lg", fw: 800 }, children: [] },
    { id: "t2", type: "Text", props: { children: "Drop between items (blue line) for exact placement.", size: "sm" }, children: [] },
    { id: "t3", type: "Text", props: { children: "Undo/Redo + Multi-component export + One-click write to repo.", size: "sm" }, children: [] }
  ]
};

export const useBuilderStore = create<BuilderState>((set, get) => ({
  root: initialRoot,
  selectedId: null,

  past: [],
  future: [],

  select: (id) => set({ selectedId: id }),

  addFromPalette: (type, parentId, index) => {
    const entry = registry[type];
    if (!entry) return;
    const node: UINode = {
      id: nanoId(),
      type,
      props: { ...entry.defaultProps },
      children: []
    };
    pushHistory(set, get, { root: insertChild(get().root, parentId, node, index) });
  },

  moveExisting: (nodeId, toParentId, toIndex) => {
    pushHistory(set, get, { root: moveNode(get().root, nodeId, toParentId, toIndex) });
  },

  updateProps: (id, patch) => {
    pushHistory(set, get, {
      root: updateNode(get().root, id, (n) => ({ ...n, props: { ...n.props, ...patch } }))
    });
  },

  deleteNode: (id) => {
    const { root, selectedId } = get();
    const { next } = removeNode(root, id);
    pushHistory(set, get, { root: next, selectedId: selectedId === id ? null : selectedId });
  },

  setComponentName: (id, name) => {
    const cleaned = name?.trim() ? name.trim() : null;
    pushHistory(set, get, {
      root: updateNode(get().root, id, (n) => ({
        ...n,
        props: {
          ...n.props,
          __componentName: cleaned ?? undefined
        }
      }))
    });
  },

  undo: () => {
    const s = get();
    if (s.past.length === 0) return;

    const prev = s.past[s.past.length - 1];
    const current: Snapshot = { root: clone(s.root), selectedId: s.selectedId };

    set({
      root: prev.root,
      selectedId: prev.selectedId,
      past: s.past.slice(0, -1),
      future: [current, ...s.future]
    });
  },

  redo: () => {
    const s = get();
    if (s.future.length === 0) return;

    const next = s.future[0];
    const current: Snapshot = { root: clone(s.root), selectedId: s.selectedId };

    set({
      root: next.root,
      selectedId: next.selectedId,
      past: [...s.past, current],
      future: s.future.slice(1)
    });
  },

  canUndo: () => get().past.length > 0,
  canRedo: () => get().future.length > 0,

  getSelected: () => {
    const { root, selectedId } = get();
    if (!selectedId) return null;
    return findNode(root, selectedId);
  }
}));
