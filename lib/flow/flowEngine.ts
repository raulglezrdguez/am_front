import { blacklist, evaluateCondition } from "./evaluator";
import { create, all } from "mathjs";
import { useFlowStore } from "@/lib/stores/flowStore";
import type {
  FlowExecutionMode,
  GeminiNodeData,
  HttpNodeData,
  MyEdge,
  MyNode,
} from "@/types/flow";

const allowedScope = { ...all };
for (const key of blacklist) {
  if (Object.prototype.hasOwnProperty.call(allowedScope, key)) {
    delete allowedScope[key];
  }
}

const safeOutputMath = create(allowedScope);

function interpolateVariables(
  template: string,
  answers: Record<string, unknown>,
): string {
  return template.replace(/\{\{\s*([^}]+)\s*\}\}/g, (_match, expr: string) => {
    const cleanKey = expr.trim();
    if (cleanKey in answers) {
      const val = answers[cleanKey];
      return typeof val === "object" ? JSON.stringify(val) : String(val ?? "");
    }
    const parts = cleanKey.split(".");
    let cur: unknown = answers;
    for (const part of parts) {
      if (cur && typeof cur === "object" && part in cur) {
        cur = (cur as Record<string, unknown>)[part];
      } else {
        return "";
      }
    }
    return typeof cur === "object" ? JSON.stringify(cur) : String(cur ?? "");
  });
}

function resolveOutputResult(
  rawTemplate: string,
  answers: Record<string, unknown>,
): unknown {
  const interpolated = interpolateVariables(rawTemplate, answers).trim();
  if (!interpolated) return "Flujo completado";

  // Si la plantilla era exactamente una variable (ej. "{{pregunta1}}"), devolvemos su valor tipado
  const singleVarMatch = rawTemplate.trim().match(/^\{\{\s*([^}]+)\s*\}\}$/);
  if (singleVarMatch) {
    const key = singleVarMatch[1].trim();
    if (key in answers) {
      return answers[key];
    }
  }

  // Intentar evaluar si es una expresión matemática o lógica válida (ej. "{{pregunta1}} + 10" o "{{pregunta1}} > 0 ? 'Sí' : 'No'")
  try {
    const evaluated = safeOutputMath.evaluate(interpolated, { answers });
    if (
      typeof evaluated === "number" ||
      typeof evaluated === "boolean" ||
      typeof evaluated === "string"
    ) {
      return evaluated;
    }
  } catch {
    // Si es texto descriptivo con variables interpoladas (ej. "Valor: 1"), devolver el texto interpolado
  }

  return interpolated;
}

export interface FlowEngineOptions {
  mode: FlowExecutionMode;
  geminiApiKey?: string | null;
}

export function findNextEdgeFromNode(
  fromNodeId: string,
  edges: MyEdge[],
  answers: Record<string, unknown>,
): MyEdge | null {
  const outgoing = edges.filter((e) => e.source === fromNodeId);
  for (const edge of outgoing) {
    if (edge.data?.condition) {
      if (evaluateCondition(edge.data.condition, answers)) {
        return edge;
      }
    } else {
      return edge;
    }
  }
  return null;
}

async function executeHttpNode(
  node: Extract<MyNode, { type: "http_request" }>,
) {
  const data = node.data as HttpNodeData;
  const response = await fetch(data.endpoint, {
    method: data.method || "GET",
    headers: { "Content-Type": "application/json" },
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} en ${data.endpoint}`);
  }
  return data.responseType === "text" ? response.text() : response.json();
}

function interpolatePrompt(
  prompt: string,
  answers: Record<string, unknown>,
): string {
  return prompt.replace(/\{\{\s*([^}]+)\s*\}\}/g, (_match, expr: string) => {
    const cleanKey = expr.trim();
    if (cleanKey in answers) {
      const val = answers[cleanKey];
      return typeof val === "object" ? JSON.stringify(val) : String(val ?? "");
    }
    const parts = cleanKey.split(".");
    let cur: unknown = answers;
    for (const part of parts) {
      if (cur && typeof cur === "object" && part in cur) {
        cur = (cur as Record<string, unknown>)[part];
      } else {
        return "";
      }
    }
    return typeof cur === "object" ? JSON.stringify(cur) : String(cur ?? "");
  });
}

async function executeGeminiNode(
  node: Extract<MyNode, { type: "gemini" }>,
  answers: Record<string, unknown>,
  apiKey?: string | null,
) {
  const data = node.data as GeminiNodeData;
  if (!apiKey) {
    throw new Error(
      "No se ha configurado una API key de Gemini para ejecutar el nodo.",
    );
  }

  const filledPrompt = interpolatePrompt(data.prompt || "", answers);
  const model = data.model || "gemini-2.5-flash";

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: filledPrompt }] }],
        generationConfig: {
          temperature: data.temperature ?? 1.0,
        },
      }),
    },
  );

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(
      `Error Gemini API: ${errorBody?.error?.message || response.statusText}`,
    );
  }

  const json = await response.json();
  return (
    json.candidates?.[0]?.content?.parts?.[0]?.text ||
    "Sin respuesta del modelo"
  );
}

/**
 * Avanza la ejecución desde `fromNodeId` hasta encontrar el siguiente nodo
 * que requiera interacción (`question` o `gemini_info`), o hasta completar/fallar.
 */
export async function advanceFlowFrom(
  fromNodeId: string | null,
  options: FlowEngineOptions,
): Promise<void> {
  const store = useFlowStore.getState();
  const { nodes, edges } = store;

  let nextNode: MyNode | undefined;

  if (!fromNodeId) {
    nextNode = nodes.find((n) => n.type === "input");
    if (!nextNode) {
      store.setExecutionStatus("error");
      store.setExecutionError("No se encontró un nodo de inicio (Input).");
      return;
    }
  } else {
    const currentAnswers = useFlowStore.getState().answers;
    const chosenEdge = findNextEdgeFromNode(fromNodeId, edges, currentAnswers);
    if (!chosenEdge) {
      store.setCurrentNodeId(null);
      store.setExecutionStatus("completed");
      return;
    }
    store.markEdgeTraversed(chosenEdge.id);
    nextNode = nodes.find((n) => n.id === chosenEdge.target);
    if (!nextNode) {
      store.setCurrentNodeId(null);
      store.setExecutionStatus("completed");
      return;
    }
  }

  let cursorNode: MyNode | undefined = nextNode;

  while (cursorNode) {
    useFlowStore.getState().setCurrentNodeId(cursorNode.id);
    useFlowStore.getState().setNodeStatus(cursorNode.id, "running");
    useFlowStore.getState().setExecutionStatus("running");

    if (cursorNode.type === "input") {
      useFlowStore.getState().setNodeStatus(cursorNode.id, "executed");
      const edge = findNextEdgeFromNode(
        cursorNode.id,
        useFlowStore.getState().edges,
        useFlowStore.getState().answers,
      );
      if (!edge) {
        useFlowStore.getState().setCurrentNodeId(null);
        useFlowStore.getState().setExecutionStatus("completed");
        return;
      }
      useFlowStore.getState().markEdgeTraversed(edge.id);
      cursorNode = useFlowStore
        .getState()
        .nodes.find((n) => n.id === edge.target);
      continue;
    }

    if (cursorNode.type === "question" || cursorNode.type === "gemini_info") {
      useFlowStore.getState().setExecutionStatus("waiting_input");
      return;
    }

    if (cursorNode.type === "http_request") {
      try {
        const output = await executeHttpNode(cursorNode);
        useFlowStore.getState().setAnswer(cursorNode.id, output);
        useFlowStore.getState().setNodeStatus(cursorNode.id, "executed");
      } catch (err) {
        const msg = (err as Error).message || "Error en petición HTTP";
        useFlowStore.getState().setAnswer(cursorNode.id, { error: msg });
        useFlowStore.getState().setNodeStatus(cursorNode.id, "error");
        useFlowStore.getState().setExecutionError(msg);
        useFlowStore.getState().setExecutionStatus("error");
        return;
      }
    } else if (cursorNode.type === "gemini") {
      try {
        const output = await executeGeminiNode(
          cursorNode,
          useFlowStore.getState().answers,
          options.geminiApiKey,
        );
        useFlowStore.getState().setAnswer(cursorNode.id, output);
        useFlowStore.getState().setNodeStatus(cursorNode.id, "executed");
      } catch (err) {
        const msg = (err as Error).message || "Error en nodo Gemini";
        useFlowStore.getState().setAnswer(cursorNode.id, { error: msg });
        useFlowStore.getState().setNodeStatus(cursorNode.id, "error");
        useFlowStore.getState().setExecutionError(msg);
        useFlowStore.getState().setExecutionStatus("error");
        return;
      }
    } else if (cursorNode.type === "output") {
      const rawResult =
        typeof cursorNode.data?.result === "string" && cursorNode.data.result
          ? cursorNode.data.result
          : "Flujo completado";
      const resolvedResult = resolveOutputResult(
        rawResult,
        useFlowStore.getState().answers,
      );
      useFlowStore.getState().setAnswer(cursorNode.id, resolvedResult);
      useFlowStore.getState().setNodeStatus(cursorNode.id, "executed");
      useFlowStore.getState().setCurrentNodeId(null);
      useFlowStore.getState().setExecutionStatus("completed");
      return;
    }

    const nextEdge = findNextEdgeFromNode(
      cursorNode.id,
      useFlowStore.getState().edges,
      useFlowStore.getState().answers,
    );
    if (!nextEdge) {
      useFlowStore.getState().setCurrentNodeId(null);
      useFlowStore.getState().setExecutionStatus("completed");
      return;
    }
    useFlowStore.getState().markEdgeTraversed(nextEdge.id);
    cursorNode = useFlowStore
      .getState()
      .nodes.find((n) => n.id === nextEdge.target);
  }

  useFlowStore.getState().setCurrentNodeId(null);
  useFlowStore.getState().setExecutionStatus("completed");
}

export async function startFlowExecution(
  options: FlowEngineOptions = { mode: "test" },
): Promise<void> {
  const store = useFlowStore.getState();
  store.resetExecutionState();
  await advanceFlowFrom(null, options);
}

export async function submitNodeAnswerAndContinue(
  nodeId: string,
  answer: unknown,
  options: FlowEngineOptions = { mode: "test" },
): Promise<void> {
  const store = useFlowStore.getState();
  store.setAnswer(nodeId, answer);
  store.setNodeStatus(nodeId, "executed");
  await advanceFlowFrom(nodeId, options);
}
