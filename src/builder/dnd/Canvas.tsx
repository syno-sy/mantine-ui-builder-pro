import { Paper, Stack, Text } from "@mantine/core";
import { useBuilderStore } from "../store";
import { ChildrenList } from "./ChildrenList";

export function Canvas() {
  const root = useBuilderStore((s) => s.root);
  const select = useBuilderStore((s) => s.select);

  return (
    <Stack gap="sm">
      <Stack gap={2}>
        <Text fw={900}>Canvas</Text>
        <Text size="sm" c="dimmed">Drop on dashed lines for exact placement. Click nodes to select.</Text>
      </Stack>

      <Paper
        withBorder
        radius="lg"
        p="md"
        style={{ minHeight: 520 }}
        onClick={() => select(root.id)}
      >
        <ChildrenList parent={root} />
      </Paper>
    </Stack>
  );
}
