import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors
} from "@dnd-kit/core";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import { AppShell, Button, Code, Group, Modal, Paper, ScrollArea, Stack, Text, TextInput, Tooltip } from "@mantine/core";
import { Fragment, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useBuilderStore } from "./store";
import { exportToTsx, downloadTextFile, exportToRepoFile } from "./exporter";
import { parseActive, parseDrop } from "./dnd/ids";
import { Palette } from "./dnd/Palette";
import { Canvas } from "./dnd/Canvas";
import { Inspector } from "./dnd/Inspector";
import { registry } from "./registry";
import type { UINode } from "./types";

export function BuilderPage() {
  const root = useBuilderStore((s) => s.root);
  const addFromPalette = useBuilderStore((s) => s.addFromPalette);
  const moveExisting = useBuilderStore((s) => s.moveExisting);
  const undo = useBuilderStore((s) => s.undo);
  const redo = useBuilderStore((s) => s.redo);
  const canUndo = useBuilderStore((s) => s.canUndo());
  const canRedo = useBuilderStore((s) => s.canRedo());

  const [activeLabel, setActiveLabel] = useState<string | null>(null);
  const [activeKind, setActiveKind] = useState<"palette" | "node" | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [exportText, setExportText] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [repoPath, setRepoPath] = useState("src/generated/GeneratedUI.tsx");
  const [writeStatus, setWriteStatus] = useState<string | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const isMac = navigator.platform.toLowerCase().includes("mac");
      const mod = isMac ? e.metaKey : e.ctrlKey;
      if (!mod) return;

      // Ctrl/Cmd+Z / Ctrl+Shift+Z
      if (e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      }
      // Ctrl/Cmd+Y
      if (e.key.toLowerCase() === "y") {
        e.preventDefault();
        redo();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [undo, redo]);

  function onDragStart(e: DragStartEvent) {
    const id = String(e.active.id);
    const parsed = parseActive(id);
    if (!parsed) return;
    setActiveLabel(parsed.kind === "palette" ? parsed.type : parsed.id);
    setActiveKind(parsed.kind);
  }

  function onDragEnd(e: DragEndEvent) {
    setActiveLabel(null);
    setActiveKind(null);

    const activeId = String(e.active.id);
    const overId = e.over?.id ? String(e.over.id) : null;
    if (!overId) return;

    const active = parseActive(activeId);
    const drop = parseDrop(overId);

    if (!active || !drop) return;

    if (active.kind === "palette") {
      addFromPalette(active.type, drop.parentId, drop.index);
      return;
    }

    if (active.kind === "node") {
      moveExisting(active.id, drop.parentId, drop.index);
      return;
    }
  }

  function doExport() {
    const tsx = exportToTsx(root);
    setExportText(tsx);
    setExportOpen(true);
    setWriteStatus(null);
  }

  function renderNode(node: UINode): ReactNode {
    const entry = registry[node.type];
    if (!entry) return <div>Unknown: {node.type}</div>;

    const Component = entry.component as React.ComponentType<any>;
    const props: Record<string, any> = { ...(node.props ?? {}) };
    for (const key of Object.keys(props)) {
      if (key.startsWith("__")) delete props[key];
    }

    const childrenProp = entry.childrenProp ?? "children";
    const inlineChild = props[childrenProp];
    if (inlineChild !== undefined) delete props[childrenProp];

    const childNodes = entry.canHaveChildren ? (node.children ?? []) : [];
    const renderedChildren = childNodes.map((c) => <Fragment key={c.id}>{renderNode(c)}</Fragment>);

    if (inlineChild === undefined && renderedChildren.length === 0) {
      return <Component {...props} />;
    }

    return (
      <Component {...props}>
        {inlineChild !== undefined ? String(inlineChild) : null}
        {renderedChildren}
      </Component>
    );
  }

  async function writeToRepo() {
    try {
      setWriteStatus("Writing...");
      const res = await exportToRepoFile(exportText, repoPath);
      setWriteStatus(`✅ Written: ${res.written}`);
    } catch (e: any) {
      setWriteStatus(`❌ ${String(e?.message ?? e)}`);
    }
  }

  return (
    <>
      <DndContext
        sensors={sensors}
        modifiers={activeKind === "node" ? [restrictToVerticalAxis] : []}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
      >
        <AppShell padding="md" navbar={{ width: 320, breakpoint: "sm" }} aside={{ width: 380, breakpoint: "md" }}>
          <AppShell.Navbar p="md">
            <Palette />
          </AppShell.Navbar>

          <AppShell.Main>
            <Stack>
              <Group justify="space-between">
                <Stack gap={2}>
                  <Text fw={1000} size="lg">Mantine UI Builder Pro</Text>
                  <Text size="sm" c="dimmed">Undo/Redo • Exact-index drop • Multi-component export • One-click write</Text>
                </Stack>

                <Group>
                  <Tooltip label="Undo (Ctrl/Cmd+Z)">
                    <Button variant="light" onClick={undo} disabled={!canUndo}>Undo</Button>
                  </Tooltip>
                  <Tooltip label="Redo (Ctrl/Cmd+Y or Ctrl/Cmd+Shift+Z)">
                    <Button variant="light" onClick={redo} disabled={!canRedo}>Redo</Button>
                  </Tooltip>
                  <Button variant="light" onClick={() => setPreviewOpen(true)}>Preview</Button>
                  <Button onClick={doExport}>Export TSX</Button>
                </Group>
              </Group>

              <Canvas />
            </Stack>
          </AppShell.Main>

          <AppShell.Aside p="md">
            <Inspector />
          </AppShell.Aside>
        </AppShell>

        <DragOverlay>
          {activeLabel ? (
            <div
              style={{
                padding: 10,
                borderRadius: 12,
                border: "1px solid rgba(255,255,255,0.2)",
                background: "rgba(0,0,0,0.6)",
                backdropFilter: "blur(6px)"
              }}
            >
              <Text size="sm" fw={800}>{activeLabel}</Text>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <Modal opened={exportOpen} onClose={() => setExportOpen(false)} title="Generated TSX" size="xl">
        <Stack>
          <Group justify="flex-end">
            <Button variant="light" onClick={() => downloadTextFile("GeneratedUI.tsx", exportText)}>
              Download GeneratedUI.tsx
            </Button>
          </Group>

          <Group align="end" grow>
            <TextInput
              label="Write into repo (dev server)"
              description="Runs only in Vite dev. Writes file on your disk."
              value={repoPath}
              onChange={(e) => setRepoPath(e.currentTarget.value)}
            />
            <Button onClick={writeToRepo}>Write file</Button>
          </Group>

          {writeStatus ? <Text size="sm">{writeStatus}</Text> : null}

          <ScrollArea h={420}>
            <Code block>{exportText}</Code>
          </ScrollArea>
        </Stack>
      </Modal>

      <Modal opened={previewOpen} onClose={() => setPreviewOpen(false)} title="Preview" size="xl">
        <Paper withBorder radius="lg" p="md">
          <ScrollArea h={520}>
            <Stack gap="md">
              {renderNode(root)}
            </Stack>
          </ScrollArea>
        </Paper>
      </Modal>
    </>
  );
}
