import { create } from "zustand";
import type { MyNode, MyEdge, MyNodeType } from "@/types/flow";
import { applyNodeChanges, applyEdgeChanges, addEdge } from "@xyflow/react";
import type {
  NodeChange,
  EdgeChange,
  Connection,
  XYPosition,
  Viewport,
} from "@xyflow/react";
import { getNodeDataByType } from "@/lib/nodeDataGenerator";

const DEFAULT_VIEWPORT: Viewport = { x: 0, y: 0, zoom: 1 };

type FlowStore = {
  nodes: MyNode[];
  edges: MyEdge[];
  nodeSelected: MyNode | null;
  edgeSelected: MyEdge | null;
  viewport: Viewport;

  hydrateDiagram: (params: {
    nodes?: MyNode[];
    edges?: MyEdge[];
    viewport?: Partial<Viewport> | null;
  }) => void;
  resetFlow: () => void;

  // ... resto de propiedades y acciones existentes ...
  setNodes: (nodes: MyNode[] | ((nds: MyNode[]) => MyNode[])) => void;
  setEdges: (edges: MyEdge[] | ((eds: MyEdge[]) => MyEdge[])) => void;
  onNodesChange: (changes: NodeChange<MyNode>[]) => void;
  onEdgesChange: (changes: EdgeChange<MyEdge>[]) => void;
  onConnect: (connection: Connection) => void;
  setNodeSelected: (node: MyNode | null) => void;
  setEdgeSelected: (edge: MyEdge | null) => void;
  updateNodeData: (nodeId: string, newNodeId: string, data: object) => void;
  updateEdgeData: (edgeId: string, data: object) => void;
  addNode: (params: { type: MyNodeType; position: XYPosition }) => void;
  setViewport: (viewport: Viewport) => void;
};

export const useFlowStore = create<FlowStore>()((set) => ({
  nodes: [],
  edges: [],
  nodeSelected: null,
  edgeSelected: null,
  viewport: { ...DEFAULT_VIEWPORT },

  hydrateDiagram: ({ nodes = [], edges = [], viewport }) =>
    set({
      nodes,
      edges,
      nodeSelected: null,
      edgeSelected: null,
      viewport: {
        x: viewport?.x ?? DEFAULT_VIEWPORT.x,
        y: viewport?.y ?? DEFAULT_VIEWPORT.y,
        zoom: viewport?.zoom ?? DEFAULT_VIEWPORT.zoom,
      },
    }),

  resetFlow: () =>
    set({
      nodes: [],
      edges: [],
      nodeSelected: null,
      edgeSelected: null,
      viewport: { ...DEFAULT_VIEWPORT },
    }),

  // ... resto de acciones del store ...
  setNodes: (nodes) =>
    set(
      typeof nodes === "function"
        ? (state) => ({ nodes: nodes(state.nodes) })
        : { nodes },
    ),
  setEdges: (edges) =>
    set(
      typeof edges === "function"
        ? (state) => ({ edges: edges(state.edges) })
        : { edges },
    ),
  onNodesChange: (changes) =>
    set((state) => ({ nodes: applyNodeChanges(changes, state.nodes) })),
  onEdgesChange: (changes) =>
    set((state) => ({ edges: applyEdgeChanges(changes, state.edges) })),
  onConnect: (connection) =>
    set((state) => ({ edges: addEdge(connection, state.edges) })),
  setNodeSelected: (node) => set({ nodeSelected: node }),
  setEdgeSelected: (edge) => set({ edgeSelected: edge }),
  updateNodeData: (nodeId, newNodeId, data) =>
    set((state) => ({
      nodes: state.nodes.map((n) => {
        if (n.id !== nodeId) return n;
        return { ...n, id: newNodeId, data: { ...n.data, ...data } } as MyNode;
      }),
      edges: state.edges.map((e) => {
        const updatedEdge = { ...e };
        if (e.source === nodeId) updatedEdge.source = newNodeId;
        if (e.target === nodeId) updatedEdge.target = newNodeId;
        return updatedEdge;
      }),
    })),
  updateEdgeData: (edgeId, data) =>
    set((state) => ({
      edges: state.edges.map((e) => {
        if (e.id !== edgeId) return e;
        return { ...e, data: { ...e.data, ...data } } as MyEdge;
      }),
    })),
  addNode: ({ type, position }) =>
    set((state) => {
      const id = `${Math.random().toString(36).substring(2)}`;
      const defaultData = getNodeDataByType(type);

      const newNode: MyNode = {
        id,
        type,
        position,
        data: { ...defaultData },
      } as MyNode;

      return { nodes: [...state.nodes, newNode] };
    }),
  setViewport: (viewport) => set({ viewport }),
}));
