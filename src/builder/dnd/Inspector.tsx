import {
  Button,
  Divider,
  Group,
  NumberInput,
  Select as MantineSelect,
  Stack,
  Switch,
  Text,
  TextInput,
  Code,
  Notification
} from "@mantine/core";
import { useState } from "react";
import { registry } from "../registry";
import { useBuilderStore } from "../store";

export function Inspector() {
  const root = useBuilderStore((s) => s.root);
  const selectedId = useBuilderStore((s) => s.selectedId);
  const selected = useBuilderStore((s) => s.getSelected());
  const updateProps = useBuilderStore((s) => s.updateProps);
  const del = useBuilderStore((s) => s.deleteNode);
  const setComponentName = useBuilderStore((s) => s.setComponentName);

  const [nameDraft, setNameDraft] = useState("");
  const [note, setNote] = useState<string | null>(null);

  if (!selectedId || !selected) {
    return (
      <Stack>
        <Text fw={900}>Inspector</Text>
        <Text size="sm" c="dimmed">Select a node to edit props and mark it as an exported component.</Text>
      </Stack>
    );
  }

  const entry = registry[selected.type];
  if (!entry) {
    return (
      <Stack>
        <Text fw={900}>Inspector</Text>
        <Text size="sm" c="red">Unknown component: {selected.type}</Text>
      </Stack>
    );
  }

  const editors = entry.editableProps;
  const currentName = (selected.props?.__componentName as string | undefined) ?? "";

  return (
    <Stack gap="sm">
      <Stack gap={2}>
        <Text fw={900}>Inspector</Text>
        <Text size="sm" c="dimmed">{selected.type} • {selected.id}</Text>
      </Stack>

      {note ? (
        <Notification withCloseButton onClose={() => setNote(null)}>{note}</Notification>
      ) : null}

      <Divider />

      <Stack gap={8}>
        <Text fw={800} size="sm">Export as component</Text>
        <Text size="xs" c="dimmed">
          Set a valid TS identifier (e.g. <Code>LoginCard</Code>). Export will generate <Code>export function LoginCard()</Code>
          and replace this node with <Code>&lt;LoginCard /&gt;</Code> in the main export.
        </Text>
        <Group grow>
          <TextInput
            label="Component name"
            placeholder="e.g. LoginCard"
            value={nameDraft || currentName}
            onChange={(e) => setNameDraft(e.currentTarget.value)}
          />
          <Button
            variant="light"
            onClick={() => {
              setComponentName(selected.id, (nameDraft || currentName).trim() || null);
              setNameDraft("");
              setNote("Component name saved.");
            }}
          >
            Save
          </Button>
        </Group>
        <Button
          variant="subtle"
          color="red"
          onClick={() => {
            setComponentName(selected.id, null);
            setNameDraft("");
            setNote("Component extraction removed.");
          }}
        >
          Remove component extraction
        </Button>
      </Stack>

      <Divider />

      <Stack gap="sm">
        {Object.entries(editors).map(([key, meta]) => {
          const val = selected.props?.[key];

          if (meta.kind === "string") {
            return (
              <TextInput
                key={key}
                label={meta.label}
                placeholder={meta.placeholder}
                value={val ?? ""}
                onChange={(e) => updateProps(selected.id, { [key]: e.currentTarget.value })}
              />
            );
          }

          if (meta.kind === "number") {
            return (
              <NumberInput
                key={key}
                label={meta.label}
                value={typeof val === "number" ? val : undefined}
                min={meta.min}
                max={meta.max}
                onChange={(v) => updateProps(selected.id, { [key]: typeof v === "number" ? v : undefined })}
              />
            );
          }

          if (meta.kind === "boolean") {
            return (
              <Switch
                key={key}
                label={meta.label}
                checked={Boolean(val)}
                onChange={(e) => updateProps(selected.id, { [key]: e.currentTarget.checked })}
              />
            );
          }

          if (meta.kind === "select") {
            return (
              <MantineSelect
                key={key}
                label={meta.label}
                data={meta.options}
                value={val ?? null}
                onChange={(v) => updateProps(selected.id, { [key]: v })}
                clearable
              />
            );
          }

          return null;
        })}
      </Stack>

      <Divider />

      <Group justify="space-between">
        <Button
          color="red"
          variant="light"
          disabled={selected.id === root.id}
          onClick={() => del(selected.id)}
        >
          Delete
        </Button>
      </Group>
    </Stack>
  );
}
