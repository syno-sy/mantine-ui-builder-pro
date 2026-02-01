# Mantine UI Builder Pro (Vite + React + TS)

Features included:
- Drag components from palette and drop into **exact index** (drop lines)
- Nested containers (Stack/Group/Card/Grid/Grid.Col/Tabs/*)
- Undo / Redo (Ctrl/Cmd+Z, Ctrl/Cmd+Y, Ctrl/Cmd+Shift+Z)
- Inspector to edit props and **extract any node as exported component**
- Export TSX (downloads a file)
- **One-click write** into your repo via Vite dev server endpoint `/__export_tsx`

## Run

```bash
npm i
npm run dev
```

## One-click write to repo
- Works only while running `npm run dev`
- In Export modal, set the path (default `src/generated/GeneratedUI.tsx`) and click **Write file**
- The file will be written on disk.

## Tabs usage
For tabs, create a structure like:

- Tabs
  - TabsList
    - TabsTab (value="tab1")
    - TabsTab (value="tab2")
  - TabsPanel (value="tab1")
    - Text ...
  - TabsPanel (value="tab2")
    - Text ...
