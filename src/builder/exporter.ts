import type { UINode } from "./types";
import { registry } from "./registry";

function escapeText(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function jsxAttrValue(v: any): string {
  if (v === null) return "{null}";
  if (typeof v === "string") return JSON.stringify(v);
  if (typeof v === "number" || typeof v === "boolean") return `{${String(v)}}`;
  return `{${JSON.stringify(v, null, 2)}}`;
}

function isValidIdentifier(name: string) {
  return /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(name);
}

function collectComponentNames(root: UINode) {
  const namesById = new Map<string, string>();

  function walk(n: UINode) {
    const raw = n.props?.__componentName;
    if (typeof raw === "string" && raw.trim()) {
      const name = raw.trim();
      if (isValidIdentifier(name)) namesById.set(n.id, name);
    }
    for (const c of n.children) walk(c);
  }
  walk(root);

  // Deduplicate names by suffixing
  const used = new Set<string>();
  for (const [id, name] of [...namesById.entries()]) {
    let final = name;
    let i = 2;
    while (used.has(final)) {
      final = `${name}${i++}`;
    }
    used.add(final);
    namesById.set(id, final);
  }

  return namesById;
}

function buildImports(used: Set<string>) {
  const byFrom = new Map<string, Set<string>>();
  for (const typeOrTag of used) {
    // typeOrTag can be "Grid.Col" or "Tabs.List" etc; for import we import Grid, Tabs, etc.
    const base = typeOrTag.includes(".") ? typeOrTag.split(".")[0] : typeOrTag;
    const entry = registry[typeOrTag] ?? registry[base] ?? registry[typeOrTag.replace(".", "")];
    const from = entry?.importFrom ?? "@mantine/core";
    const set = byFrom.get(from) ?? new Set<string>();
    set.add(base);
    byFrom.set(from, set);
  }

  const lines: string[] = [];
  for (const [from, comps] of [...byFrom.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    const unique = [...comps].sort();
    lines.push(`import { ${unique.join(", ")} } from "${from}";`);
  }
  return lines.join("\n");
}

function nodeTag(node: UINode): string {
  const entry = registry[node.type];
  return entry?.exportTag ?? node.type;
}

function stripInternalProps(props: Record<string, any>) {
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(props ?? {})) {
    if (k.startsWith("__")) continue;
    out[k] = v;
  }
  return out;
}

function nodeToJsx(
  node: UINode,
  used: Set<string>,
  level: number,
  componentNamesById: Map<string, string>,
  replaceExtractedWithComponentCall: boolean
): string {
  const extractedName = componentNamesById.get(node.id);
  if (replaceExtractedWithComponentCall && extractedName) {
    return `${"  ".repeat(level)}<${extractedName} />`;
  }

  const tag = nodeTag(node);
  used.add(tag);

  const entry = registry[node.type];
  if (!entry) {
    return `${"  ".repeat(level)}<div>Unknown: ${escapeText(node.type)}</div>`;
  }

  const props = stripInternalProps({ ...(node.props ?? {}) });
  const childrenProp = entry.childrenProp ?? "children";

  const inlineText = props[childrenProp] !== undefined && props[childrenProp] !== null
    ? String(props[childrenProp])
    : null;

  delete props[childrenProp];

  const attrParts: string[] = [];
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined) continue;
    if (typeof v === "boolean" && v === true) {
      attrParts.push(k);
      continue;
    }
    attrParts.push(`${k}=${jsxAttrValue(v)}`);
  }
  const attrs = attrParts.length ? " " + attrParts.join(" ") : "";

  const childNodes = entry.canHaveChildren ? (node.children ?? []) : [];
  const hasNodeChildren = childNodes.length > 0;

  if (!inlineText && !hasNodeChildren) {
    return `${"  ".repeat(level)}<${tag}${attrs} />`;
  }

  const open = `${"  ".repeat(level)}<${tag}${attrs}>`;
  const close = `${"  ".repeat(level)}</${tag}>`;

  const body: string[] = [];
  if (inlineText) body.push(`${"  ".repeat(level + 1)}${escapeText(inlineText)}`);
  for (const c of childNodes) {
    body.push(nodeToJsx(c, used, level + 1, componentNamesById, replaceExtractedWithComponentCall));
  }

  return [open, ...body, close].join("\n");
}

export function exportToTsx(root: UINode) {
  const used = new Set<string>();
  const componentNamesById = collectComponentNames(root);

  // Generate extracted components first (they render the node as-is, without replacing nested extractions)
  const extracted: string[] = [];
  for (const [id, name] of [...componentNamesById.entries()]) {
    // Find node by id
    const node = (function find(n: UINode): UINode | null {
      if (n.id === id) return n;
      for (const c of n.children) {
        const f = find(c);
        if (f) return f;
      }
      return null;
    })(root);
    if (!node) continue;

    const jsx = nodeToJsx(node, used, 2, componentNamesById, false);
    extracted.push(`export function ${name}() {\n  return (\n${jsx}\n  );\n}\n`);
  }

  // Default component replaces extracted nodes with <Name />
  const mainJsx = nodeToJsx(root, used, 2, componentNamesById, true);
  const imports = buildImports(used);

  const header = `/* Auto-generated by Mantine UI Builder Pro */\n`;
  return `${header}${imports}\n\n${extracted.join("\n")}\nexport default function GeneratedUI() {\n  return (\n${mainJsx}\n  );\n}\n`;
}

export async function exportToRepoFile(content: string, filePath = "src/generated/GeneratedUI.tsx") {
  const res = await fetch("/__export_tsx", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ filePath, content })
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.ok) {
    throw new Error(json.error ?? "Export failed");
  }
  return json as { ok: true; written: string };
}

export function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
