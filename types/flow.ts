import { Node, Edge } from "@xyflow/react";

export type MyNodeType =
  | "input"
  | "question"
  | "http_request"
  | "gemini_info"
  | "gemini"
  | "output";

export type NodeStatus = "idle" | "running" | "executed" | "error";

export const QUESTION_TYPES = ["text", "select", "number"] as const;
export type QuestionType = (typeof QUESTION_TYPES)[number];
export type QuestionOption = { id: string; value: string; content?: string };

export const GEMINI_MODELS = [
  "gemini-2.5-flash",
  "gemini-2.5-pro",
  "gemini-2.0-flash",
  "gemini-2.0-flash-lite",
  "gemini-flash-latest",
  "gemini-flash-lite-latest",
  "gemini-pro-latest",
  "gemini-2.5-flash-lite",
] as const;
export type GeminiModel = (typeof GEMINI_MODELS)[number];

interface MyNodeDataRoot extends Record<string, unknown> {
  label: string;
}

export interface QuestionNodeData extends MyNodeDataRoot {
  question: string;
  questionType: QuestionType;
  options?: QuestionOption[];
  status?: NodeStatus;
}

export const HTTP_METHODS = ["GET", "POST", "PUT", "DELETE"] as const;
export const RESPONSE_TYPES = ["json", "text"] as const;
export type HttpMethod = (typeof HTTP_METHODS)[number];
export type ResponseType = (typeof RESPONSE_TYPES)[number];

export interface HttpNodeData extends MyNodeDataRoot {
  endpoint: string;
  method: HttpMethod;
  responseType: ResponseType;
  status?: NodeStatus;
  response?: unknown;
}

export interface GeminiInfoNodeData extends MyNodeDataRoot {
  apiKey?: string;
  status?: NodeStatus;
}

export interface GeminiNodeData extends MyNodeDataRoot {
  prompt: string;
  model: GeminiModel;
  temperature?: number;
  status?: NodeStatus;
  response?: unknown;
}

export interface InputNodeData extends MyNodeDataRoot {
  status?: NodeStatus;
}

export interface OutputNodeData extends MyNodeDataRoot {
  status?: NodeStatus;
  result: string;
}

export type QuestionNode = Extract<MyNode, { type: "question" }>;
export type OutputNode = Extract<MyNode, { type: "output" }>;
export const isQuestionNode = (n: MyNode): n is QuestionNode =>
  n.type === "question";
export const isOutputNode = (n: MyNode): n is OutputNode => n.type === "output";

export type MyNode =
  | Node<InputNodeData, "input">
  | Node<QuestionNodeData, "question">
  | Node<HttpNodeData, "http_request">
  | Node<GeminiInfoNodeData, "gemini_info">
  | Node<GeminiNodeData, "gemini">
  | Node<OutputNodeData, "output">;

export interface MyEdge extends Edge {
  data?: {
    condition?: string;
  };
}

export type FlowExecutionMode = "test" | "patient";
export type FlowExecutionStatus =
  | "idle"
  | "running"
  | "waiting_input"
  | "completed"
  | "error";
