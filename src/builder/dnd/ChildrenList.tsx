import type { UINode } from "../types";
import { registry } from "../registry";
import { DropLine } from "./DropLine";
import { NodeCard } from "./NodeCard";

export function ChildrenList({ parent }: { parent: UINode }) {
  const entry = registry[parent.type];
  const canHaveChildren = Boolean(entry?.canHaveChildren);
  const children = parent.children ?? [];

  if (!canHaveChildren) return null;

  return (
    <div style={{ paddingLeft: 10 }}>
      <DropLine parentId={parent.id} index={0} />
      {children.map((c, i) => (
        <div key={c.id}>
          <NodeCard node={c} />
          {/* If container, render its children list */}
          {registry[c.type]?.canHaveChildren ? (
            <div
              style={{
                marginTop: 6,
                marginBottom: 6,
                padding: 8,
                borderRadius: 12,
                border: "1px solid rgba(255,255,255,0.08)",
                background: "rgba(255,255,255,0.02)"
              }}
            >
              <ChildrenList parent={c} />
            </div>
          ) : null}
          <DropLine parentId={parent.id} index={i + 1} />
        </div>
      ))}
    </div>
  );
}
