import { useDroppable } from "@dnd-kit/core";
import { dropId } from "./ids";

export function DropLine({ parentId, index }: { parentId: string; index: number }) {
  const drop = useDroppable({ id: dropId(parentId, index) });

  return (
    <div
      ref={drop.setNodeRef}
      style={{
        height: 10,
        margin: "4px 0",
        borderRadius: 8,
        background: drop.isOver ? "rgba(34,139,230,0.7)" : "transparent",
        border: drop.isOver ? "1px solid rgba(34,139,230,0.9)" : "1px dashed rgba(255,255,255,0.15)"
      }}
    />
  );
}
