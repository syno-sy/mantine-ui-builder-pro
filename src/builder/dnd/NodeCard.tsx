import { ActionIcon, Group, Paper, Text, Tooltip } from "@mantine/core";
import { IconTrash, IconSquareRoundedPlus, IconCodeDots, IconGripVertical } from "./icons";
import type { UINode } from "../types";
import { useBuilderStore } from "../store";
import { useDraggable } from "@dnd-kit/core";
import { nodeDndId } from "./ids";

export function NodeCard({ node }: { node: UINode }) {
  const selectedId = useBuilderStore((s) => s.selectedId);
  const select = useBuilderStore((s) => s.select);
  const del = useBuilderStore((s) => s.deleteNode);

  const dnd = useDraggable({
    id: nodeDndId(node.id),
    data: { nodeId: node.id }
  });

  const isSelected = selectedId === node.id;
  const name = node.props?.__componentName as string | undefined;

  return (
    <Paper
      withBorder
      radius="md"
      p="sm"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 10,
        borderColor: isSelected ? "var(--mantine-color-blue-5)" : undefined,
        opacity: dnd.isDragging ? 0.6 : 1
      }}
      onClick={(e) => {
        e.stopPropagation();
        select(node.id);
      }}
    >
      <Group gap="sm">
        <div
          ref={dnd.setNodeRef}
          style={{ cursor: "grab", display: "flex", alignItems: "center", padding: "2px 6px", borderRadius: 8 }}
          {...dnd.listeners}
          {...dnd.attributes}
          onClick={(e) => e.stopPropagation()}
        >
          <IconGripVertical />
        </div>

        <div>
          <Text fw={800} size="sm">{node.type}{name ? `  •  ${name}` : ""}</Text>
          <Text size="xs" c="dimmed">{node.id}</Text>
        </div>
      </Group>

      <Group gap={6}>
        <Tooltip label="Delete">
          <ActionIcon variant="light" color="red" onClick={(e) => { e.stopPropagation(); del(node.id); }}>
            <IconTrash />
          </ActionIcon>
        </Tooltip>
      </Group>
    </Paper>
  );
}
