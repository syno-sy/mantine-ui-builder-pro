import type { NodeId, UINode } from "./types";

export function nanoId() {
  return Math.random().toString(16).slice(2) + Date.now().toString(16);
}

export function findNode(root: UINode, id: NodeId): UINode | null {
  if (root.id === id) return root;
  for (const c of root.children) {
    const f = findNode(c, id);
    if (f) return f;
  }
  return null;
}

export function updateNode(root: UINode, id: NodeId, updater: (n: UINode) => UINode): UINode {
  if (root.id === id) return updater(root);
  return { ...root, children: root.children.map((c) => updateNode(c, id, updater)) };
}

export function removeNode(root: UINode, id: NodeId): { next: UINode; removed: UINode | null } {
  if (root.id === id) return { next: root, removed: null }; // never remove root
  let removed: UINode | null = null;

  function walk(node: UINode): UINode {
    const kept: UINode[] = [];
    for (const c of node.children) {
      if (c.id === id) {
        removed = c;
        continue;
      }
      kept.push(walk(c));
    }
    return { ...node, children: kept };
  }

  return { next: walk(root), removed };
}

export function insertChild(root: UINode, parentId: NodeId, child: UINode, index: number): UINode {
  return updateNode(root, parentId, (p) => {
    const children = [...p.children];
    const at = Math.max(0, Math.min(index, children.length));
    children.splice(at, 0, child);
    return { ...p, children };
  });
}

export function moveNode(root: UINode, nodeId: NodeId, toParentId: NodeId, toIndex: number): UINode {
  const { next, removed } = removeNode(root, nodeId);
  if (!removed) return root;
  return insertChild(next, toParentId, removed, toIndex);
}

export function getParentAndIndex(root: UINode, childId: NodeId): { parentId: NodeId; index: number } | null {
  function walk(node: UINode): { parentId: NodeId; index: number } | null {
    const idx = node.children.findIndex((c) => c.id === childId);
    if (idx >= 0) return { parentId: node.id, index: idx };
    for (const c of node.children) {
      const r = walk(c);
      if (r) return r;
    }
    return null;
  }
  return walk(root);
}
