import { Card, Stack, Text, Badge, ScrollArea } from "@mantine/core";
import { useDraggable } from "@dnd-kit/core";
import { paletteItems, registry } from "../registry";
import { paletteId } from "./ids";

function PaletteItem({ type }: { type: string }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: paletteId(type),
    data: { type },
  });

  return (
    <Card
      ref={setNodeRef}
      withBorder
      p='sm'
      radius='md'
      style={{ cursor: "grab", opacity: isDragging ? 0.6 : 1 }}
      {...listeners}
      {...attributes}>
      <Stack gap={6}>
        <Text fw={700} size='sm'>
          {registry[type].label}
        </Text>
        <Text size='xs' c='dimmed'>
          Drag to canvas
        </Text>
      </Stack>
    </Card>
  );
}

export function Palette() {
  return (
    <Stack>
      <Stack gap={6}>
        <Text fw={900}>Palette</Text>
        <Text size='sm' c='dimmed'>
          Drag components into drop lines
        </Text>
        <Badge variant='light'>Exact index drop</Badge>
      </Stack>
      <ScrollArea
        h={800}
        offsetScrollbars
        scrollbarSize={6}
        scrollHideDelay={500}>
        <Stack>
          {paletteItems.map((t) => (
            <PaletteItem key={t} type={t} />
          ))}
        </Stack>
      </ScrollArea>
    </Stack>
  );
}
