import * as Mantine from "@mantine/core";
import coreProps from "./mantine-core-props.json";

export type PropEditor =
  | { kind: "string"; label: string; placeholder?: string }
  | { kind: "number"; label: string; min?: number; max?: number }
  | { kind: "boolean"; label: string }
  | { kind: "select"; label: string; options: string[] };

export type RegistryEntry = {
  label: string;
  importFrom: string;
  component: any;
  // Export tag can differ for subcomponents (Grid.Col, Tabs.List, ...)
  exportTag?: string;
  canHaveChildren: boolean;
  childrenProp?: string; // default "children"
  defaultProps: Record<string, any>;
  editableProps: Record<string, PropEditor>;
};

const GridColComponent = (Mantine as any).Grid?.Col ?? (Mantine as any).GridCol;
const TabsListComponent = (Mantine as any).Tabs?.List ?? (Mantine as any).TabsList;
const TabsTabComponent = (Mantine as any).Tabs?.Tab ?? (Mantine as any).TabsTab;
const TabsPanelComponent = (Mantine as any).Tabs?.Panel ?? (Mantine as any).TabsPanel;

const sizeOptions = ["xs", "sm", "md", "lg", "xl"];
const shadowOptions = ["xs", "sm", "md", "lg", "xl"];
const spacingOptions = ["0", "xs", "sm", "md", "lg", "xl"];
const radiusOptions = ["0", "xs", "sm", "md", "lg", "xl"];

const editors = {
  radius: (): PropEditor => ({ kind: "select", label: "radius", options: radiusOptions }),
  shadow: (): PropEditor => ({ kind: "select", label: "shadow", options: shadowOptions }),
  gap: (): PropEditor => ({ kind: "select", label: "gap", options: sizeOptions }),
  required: (): PropEditor => ({ kind: "boolean", label: "required" }),
  disabled: (): PropEditor => ({ kind: "boolean", label: "disabled" }),
  label: (label = "label"): PropEditor => ({ kind: "string", label }),
  placeholder: (): PropEditor => ({ kind: "string", label: "placeholder" }),
  size: (): PropEditor => ({ kind: "select", label: "size", options: sizeOptions }),
  p: (label = "padding"): PropEditor => ({ kind: "select", label, options: spacingOptions }),
  m: (label = "margin"): PropEditor => ({ kind: "select", label, options: spacingOptions }),
  fullWidth: (): PropEditor => ({ kind: "boolean", label: "fullWidth" }),
  withBorder: (): PropEditor => ({ kind: "boolean", label: "withBorder" }),
  fw: (): PropEditor => ({ kind: "number", label: "fw", min: 100, max: 900 }),
  gutter: (): PropEditor => ({ kind: "select", label: "gutter", options: sizeOptions }),
  orientation: (): PropEditor => ({ kind: "select", label: "orientation", options: ["horizontal", "vertical"] }),
  align: (): PropEditor => ({ kind: "select", label: "align", options: ["stretch", "center", "flex-start", "flex-end"] }),
  justify: (): PropEditor => ({ kind: "select", label: "justify", options: ["flex-start", "center", "space-between", "flex-end"] }),
  childrenText: (label = "text"): PropEditor => ({ kind: "string", label, placeholder: "Text..." }),
  variant: (): PropEditor => ({
    kind: "select",
    label: "variant",
    options: ["filled", "light", "outline", "subtle", "default", "transparent", "white", "gradient"]
  }),
  color: (): PropEditor => ({ kind: "string", label: "color" }),
  value: (label = "value"): PropEditor => ({ kind: "string", label }),
  defaultValue: (label = "defaultValue"): PropEditor => ({ kind: "string", label }),
  checked: (): PropEditor => ({ kind: "boolean", label: "checked" }),
  min: (): PropEditor => ({ kind: "number", label: "min" }),
  max: (): PropEditor => ({ kind: "number", label: "max" }),
  step: (): PropEditor => ({ kind: "number", label: "step" }),
  span: (): PropEditor => ({ kind: "number", label: "span", min: 1, max: 12 })
};

const editablePropFactories: Record<string, () => PropEditor> = {
  radius: editors.radius,
  shadow: editors.shadow,
  gap: editors.gap,
  required: editors.required,
  disabled: editors.disabled,
  label: () => editors.label("label"),
  description: () => editors.label("description"),
  placeholder: editors.placeholder,
  size: editors.size,
  fullWidth: editors.fullWidth,
  withBorder: editors.withBorder,
  fw: editors.fw,
  gutter: editors.gutter,
  orientation: editors.orientation,
  align: editors.align,
  justify: editors.justify,
  variant: editors.variant,
  color: editors.color,
  children: () => editors.childrenText("text"),
  value: () => editors.value("value"),
  defaultValue: () => editors.defaultValue("defaultValue"),
  checked: editors.checked,
  min: editors.min,
  max: editors.max,
  step: editors.step,
  span: editors.span,
  p: () => editors.p("padding"),
  px: () => editors.p("padding-x"),
  py: () => editors.p("padding-y"),
  pt: () => editors.p("padding-top"),
  pb: () => editors.p("padding-bottom"),
  pl: () => editors.p("padding-left"),
  pr: () => editors.p("padding-right"),
  m: () => editors.m("margin"),
  mx: () => editors.m("margin-x"),
  my: () => editors.m("margin-y"),
  mt: () => editors.m("margin-top"),
  mb: () => editors.m("margin-bottom"),
  ml: () => editors.m("margin-left"),
  mr: () => editors.m("margin-right")
};

function buildEditableProps(componentName: string): Record<string, PropEditor> {
  const props = (coreProps as Record<string, string[]>)[componentName] ?? [];
  const editable: Record<string, PropEditor> = {};
  for (const name of props) {
    const factory = editablePropFactories[name];
    if (factory) editable[name] = factory();
  }
  return editable;
}

const containerComponents = new Set<string>([
  "Accordion",
  "AppShell",
  "AspectRatio",
  "BackgroundImage",
  "Box",
  "Breadcrumbs",
  "Card",
  "Center",
  "Container",
  "Dialog",
  "Drawer",
  "Fieldset",
  "Flex",
  "Grid",
  "Group",
  "List",
  "Menu",
  "Modal",
  "NavLink",
  "Paper",
  "Popover",
  "ScrollArea",
  "SimpleGrid",
  "Spoiler",
  "Stack",
  "Table",
  "Tabs",
  "Timeline",
  "Tree"
]);

const manualRegistry: Record<string, RegistryEntry> = {
  Stack: {
    label: "Stack",
    importFrom: "@mantine/core",
    component: (Mantine as any).Stack,
    canHaveChildren: true,
    defaultProps: { gap: "md", p: "sm" },
    editableProps: buildEditableProps("Stack")
  },
  Group: {
    label: "Group",
    importFrom: "@mantine/core",
    component: (Mantine as any).Group,
    canHaveChildren: true,
    defaultProps: { gap: "md", p: "sm" },
    editableProps: buildEditableProps("Group")
  },
  Card: {
    label: "Card",
    importFrom: "@mantine/core",
    component: (Mantine as any).Card,
    canHaveChildren: true,
    defaultProps: { shadow: "sm", radius: "md", p: "md", withBorder: true },
    editableProps: buildEditableProps("Card")
  },
  Paper: {
    label: "Paper",
    importFrom: "@mantine/core",
    component: (Mantine as any).Paper,
    canHaveChildren: true,
    defaultProps: { p: "sm" },
    editableProps: buildEditableProps("Paper")
  },
  Box: {
    label: "Box",
    importFrom: "@mantine/core",
    component: (Mantine as any).Box,
    canHaveChildren: true,
    defaultProps: { },
    editableProps: buildEditableProps("Box")
  },
  Text: {
    label: "Text",
    importFrom: "@mantine/core",
    component: (Mantine as any).Text,
    canHaveChildren: false,
    childrenProp: "children",
    defaultProps: { children: "Hello", size: "md", fw: 500 },
    editableProps: {
      ...buildEditableProps("Text"),
      children: editors.childrenText("text")
    }
  },
  Button: {
    label: "Button",
    importFrom: "@mantine/core",
    component: (Mantine as any).Button,
    canHaveChildren: false,
    childrenProp: "children",
    defaultProps: { children: "Click", variant: "filled", radius: "md" },
    editableProps: {
      ...buildEditableProps("Button"),
      children: editors.childrenText("label")
    }
  },
  Divider: {
    label: "Divider",
    importFrom: "@mantine/core",
    component: (Mantine as any).Divider,
    canHaveChildren: false,
    defaultProps: { my: "sm" },
    editableProps: buildEditableProps("Divider")
  },
  Badge: {
    label: "Badge",
    importFrom: "@mantine/core",
    component: (Mantine as any).Badge,
    canHaveChildren: false,
    childrenProp: "children",
    defaultProps: { children: "New", variant: "light" },
    editableProps: {
      ...buildEditableProps("Badge"),
      children: editors.childrenText("text")
    }
  },
  TextInput: {
    label: "TextInput",
    importFrom: "@mantine/core",
    component: (Mantine as any).TextInput,
    canHaveChildren: false,
    defaultProps: { label: "Name", placeholder: "Type..." },
    editableProps: buildEditableProps("TextInput")
  },
  NumberInput: {
    label: "NumberInput",
    importFrom: "@mantine/core",
    component: (Mantine as any).NumberInput,
    canHaveChildren: false,
    defaultProps: { label: "Age", placeholder: "0" },
    editableProps: buildEditableProps("NumberInput")
  },
  Checkbox: {
    label: "Checkbox",
    importFrom: "@mantine/core",
    component: (Mantine as any).Checkbox,
    canHaveChildren: false,
    defaultProps: { label: "I agree" },
    editableProps: buildEditableProps("Checkbox")
  },
  Select: {
    label: "Select",
    importFrom: "@mantine/core",
    component: (Mantine as any).Select,
    canHaveChildren: false,
    defaultProps: { label: "Pick one", placeholder: "Select...", data: ["One", "Two", "Three"] },
    editableProps: buildEditableProps("Select")
  },
  Image: {
    label: "Image",
    importFrom: "@mantine/core",
    component: (Mantine as any).Image,
    canHaveChildren: false,
    defaultProps: { src: "https://picsum.photos/800/400", radius: "md", alt: "Image" },
    editableProps: buildEditableProps("Image")
  },
  Grid: {
    label: "Grid",
    importFrom: "@mantine/core",
    component: (Mantine as any).Grid,
    canHaveChildren: true,
    defaultProps: { gutter: "md" },
    editableProps: buildEditableProps("Grid")
  },
  GridCol: {
    label: "Grid.Col",
    importFrom: "@mantine/core",
    component: GridColComponent,
    exportTag: "Grid.Col",
    canHaveChildren: true,
    defaultProps: { span: 6 },
    editableProps: { span: editors.span() }
  },
  Tabs: {
    label: "Tabs",
    importFrom: "@mantine/core",
    component: (Mantine as any).Tabs,
    canHaveChildren: true,
    defaultProps: { defaultValue: "tab1", orientation: "horizontal" },
    editableProps: buildEditableProps("Tabs")
  },
  TabsList: {
    label: "Tabs.List",
    importFrom: "@mantine/core",
    component: TabsListComponent,
    exportTag: "Tabs.List",
    canHaveChildren: true,
    defaultProps: {},
    editableProps: {}
  },
  TabsTab: {
    label: "Tabs.Tab",
    importFrom: "@mantine/core",
    component: TabsTabComponent,
    exportTag: "Tabs.Tab",
    canHaveChildren: false,
    childrenProp: "children",
    defaultProps: { value: "tab1", children: "Tab 1" },
    editableProps: {
      value: editors.value("value"),
      children: editors.childrenText("label")
    }
  },
  TabsPanel: {
    label: "Tabs.Panel",
    importFrom: "@mantine/core",
    component: TabsPanelComponent,
    exportTag: "Tabs.Panel",
    canHaveChildren: true,
    defaultProps: { value: "tab1" },
    editableProps: { value: editors.value("value") }
  }
};

const coreComponentNames = [
  "Accordion",
  "ActionIcon",
  "Affix",
  "Alert",
  "Anchor",
  "AngleSlider",
  "AppShell",
  "AspectRatio",
  "Autocomplete",
  "Avatar",
  "BackgroundImage",
  "Badge",
  "Blockquote",
  "Breadcrumbs",
  "Box",
  "Button",
  "Burger",
  "Card",
  "Center",
  "Checkbox",
  "CheckboxCard",
  "CheckboxIndicator",
  "Chip",
  "CloseButton",
  "Code",
  "ColorInput",
  "ColorPicker",
  "ColorSwatch",
  "Combobox",
  "Container",
  "CopyButton",
  "Dialog",
  "Divider",
  "Drawer",
  "Fieldset",
  "FileButton",
  "FileInput",
  "Flex",
  "FloatingIndicator",
  "FocusTrap",
  "Grid",
  "Group",
  "Highlight",
  "HoverCard",
  "Image",
  "Indicator",
  "Input",
  "InputBase",
  "JsonInput",
  "Kbd",
  "List",
  "Loader",
  "LoadingOverlay",
  "Mark",
  "Menu",
  "Modal",
  "ModalBase",
  "MultiSelect",
  "NativeSelect",
  "NavLink",
  "Notification",
  "NumberInput",
  "Overlay",
  "Pagination",
  "Paper",
  "PasswordInput",
  "Pill",
  "PillsInput",
  "PinInput",
  "Popover",
  "Portal",
  "Progress",
  "Radio",
  "RadioCard",
  "RadioIndicator",
  "Rating",
  "RingProgress",
  "ScrollArea",
  "SegmentedControl",
  "Select",
  "SemiCircleProgress",
  "SimpleGrid",
  "Skeleton",
  "Slider",
  "Spoiler",
  "Stack",
  "Stepper",
  "Switch",
  "Table",
  "TableOfContents",
  "Tabs",
  "TagsInput",
  "Text",
  "Textarea",
  "TextInput",
  "ThemeIcon",
  "Timeline",
  "Title",
  "Tooltip",
  "Transition",
  "Tree",
  "TypographyStylesProvider",
  "UnstyledButton",
  "VisuallyHidden"
];

export const registry: Record<string, RegistryEntry> = { ...manualRegistry };

for (const name of coreComponentNames) {
  if (registry[name]) continue;
  const component = (Mantine as any)[name];
  if (!component) continue;
  registry[name] = {
    label: name,
    importFrom: "@mantine/core",
    component,
    canHaveChildren: containerComponents.has(name),
    defaultProps: {},
    editableProps: buildEditableProps(name)
  };
}

export const paletteItems = Object.keys(registry);
