export interface FlowNodePosition {
  x: number;
  y: number;
}

export interface FlowNode {
  id: string;
  type: string;
  position: FlowNodePosition;
  data?: Record<string, unknown>;
}

export interface FlowEdge {
  id: string;
  source: string;
  target: string;
  type?: string;
  data?: Record<string, unknown>;
}

export interface FlowViewport {
  x: number;
  y: number;
  zoom: number;
}

export interface FlowViewportInput {
  x?: number;
  y?: number;
  zoom?: number;
}

export interface Diagram {
  _id: string;
  exam?:
    | {
        _id: string;
        title?: string;
      }
    | string;
  nodes: FlowNode[];
  edges: FlowEdge[];
  viewport?: FlowViewport | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDiagramInput {
  exam: string;
  nodes: Record<string, unknown>[];
  edges: Record<string, unknown>[];
  viewport?: FlowViewportInput;
}

export interface UpdateDiagramInput {
  nodes?: Record<string, unknown>[];
  edges?: Record<string, unknown>[];
  viewport?: FlowViewportInput;
}

export interface DiagramByExamResponse {
  diagramByExam: Diagram | null;
}

export interface CreateDiagramResponse {
  createDiagram: Diagram;
}

export interface UpdateDiagramResponse {
  updateDiagram: Diagram;
}
