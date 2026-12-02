import { create } from "zustand";
import { applyNodeChanges, applyEdgeChanges, addEdge } from "@xyflow/react";
import type {
  NodeChange,
  EdgeChange,
  Connection,
  XYPosition,
  Viewport,
} from "@xyflow/react";
import type {
  FlowExecutionStatus,
  MyEdge,
  MyNode,
  MyNodeType,
  NodeStatus,
} from "@/types/flow";
import { getNodeDataByType } from "@/lib/nodeDataGenerator";

const DEFAULT_VIEWPORT: Viewport = { x: 0, y: 0, zoom: 1 };

export function normalizeNodeType(rawType?: string): MyNodeType {
  if (rawType === "http-request") return "http_request";
  if (rawType === "gemini-info") return "gemini_info";
  if (
    rawType === "input" ||
    rawType === "question" ||
    rawType === "http_request" ||
    rawType === "gemini_info" ||
    rawType === "gemini" ||
    rawType === "output"
  ) {
    return rawType;
  }
  return "input";
}

type FlowStore = {
  nodes: MyNode[];
  edges: MyEdge[];
  nodeSelected: MyNode | null;
  edgeSelected: MyEdge | null;
  viewport: Viewport;

  // Estado compartido de ejecución (prueba / paciente)
  answers: Record<string, unknown>;
  currentNodeId: string | null;
  executionStatus: FlowExecutionStatus;
  executionError: string | null;
  traversedEdgeIds: string[];

  hydrateDiagram: (params: {
    nodes?: MyNode[];
    edges?: MyEdge[];
    viewport?: Partial<Viewport> | null;
  }) => void;
  resetFlow: () => void;
  resetExecutionState: () => void;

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

  setNodeStatus: (nodeId: string, status: NodeStatus) => void;
  resetNodeStatuses: () => void;
  setCurrentNodeId: (nodeId: string | null) => void;
  setAnswer: (nodeId: string, answer: unknown) => void;
  clearAnswers: () => void;
  setExecutionStatus: (status: FlowExecutionStatus) => void;
  setExecutionError: (error: string | null) => void;
  markEdgeTraversed: (edgeId: string) => void;
};

export const useFlowStore = create<FlowStore>()((set) => ({
  nodes: [],
  edges: [],
  nodeSelected: null,
  edgeSelected: null,
  viewport: { ...DEFAULT_VIEWPORT },

  answers: {},
  currentNodeId: null,
  executionStatus: "idle",
  executionError: null,
  traversedEdgeIds: [],

  hydrateDiagram: ({ nodes = [], edges = [], viewport }) =>
    set({
      nodes: nodes.map((n) => {
        const normalizedType = normalizeNodeType(n.type);
        return {
          ...n,
          type: normalizedType,
          data: { ...n.data, status: "idle" },
        } as MyNode;
      }),
      edges,
      nodeSelected: null,
      edgeSelected: null,
      viewport: {
        x: viewport?.x ?? DEFAULT_VIEWPORT.x,
        y: viewport?.y ?? DEFAULT_VIEWPORT.y,
        zoom: viewport?.zoom ?? DEFAULT_VIEWPORT.zoom,
      },
      answers: {},
      currentNodeId: null,
      executionStatus: "idle",
      executionError: null,
      traversedEdgeIds: [],
    }),

  resetFlow: () =>
    set({
      nodes: [],
      edges: [],
      nodeSelected: null,
      edgeSelected: null,
      viewport: { ...DEFAULT_VIEWPORT },
      answers: {},
      currentNodeId: null,
      executionStatus: "idle",
      executionError: null,
      traversedEdgeIds: [],
    }),

  resetExecutionState: () =>
    set((state) => ({
      nodes: state.nodes.map(
        (n) => ({ ...n, data: { ...n.data, status: "idle" } }) as MyNode,
      ),
      answers: {},
      currentNodeId: null,
      executionStatus: "idle",
      executionError: null,
      traversedEdgeIds: [],
    })),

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
      const normalizedType = normalizeNodeType(type);
      const id = `${normalizedType}_${Math.random().toString(36).substring(2, 8)}`;
      const defaultData = getNodeDataByType(normalizedType);

      const newNode: MyNode = {
        id,
        type: normalizedType,
        position,
        data: { ...defaultData, status: "idle" },
      } as MyNode;

      return { nodes: [...state.nodes, newNode] };
    }),

  setViewport: (viewport) => set({ viewport }),

  setNodeStatus: (nodeId, status) =>
    set((state) => ({
      nodes: state.nodes.map((n) => {
        if (n.id !== nodeId) return n;
        return { ...n, data: { ...n.data, status } } as MyNode;
      }),
    })),

  resetNodeStatuses: () =>
    set((state) => ({
      nodes: state.nodes.map(
        (n) => ({ ...n, data: { ...n.data, status: "idle" } }) as MyNode,
      ),
    })),

  setCurrentNodeId: (nodeId) => set({ currentNodeId: nodeId }),

  setAnswer: (nodeId, answer) =>
    set((state) => ({
      answers: { ...state.answers, [nodeId]: answer },
    })),

  clearAnswers: () => set({ answers: {} }),

  setExecutionStatus: (executionStatus) => set({ executionStatus }),

  setExecutionError: (executionError) => set({ executionError }),

  markEdgeTraversed: (edgeId) =>
    set((state) =>
      state.traversedEdgeIds.includes(edgeId)
        ? state
        : { traversedEdgeIds: [...state.traversedEdgeIds, edgeId] },
    ),
}));
