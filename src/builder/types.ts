export type NodeId = string;

export type UINode = {
  id: NodeId;
  type: string;
  props: Record<string, any>;
  children: UINode[];
};

export type BuilderDoc = {
  root: UINode;
  // list of component extractions; map nodeId->componentName stored in node.props.__componentName
};

export type DropTarget = {
  parentId: NodeId;
  index: number; // insertion index within parent children
};
