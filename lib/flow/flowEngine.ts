import { blacklist, evaluateCondition } from "./evaluator";
import { create, all } from "mathjs";
import { useFlowStore } from "@/lib/stores/flowStore";
import type {
  FlowExecutionMode,
  HttpNodeData,
  MyEdge,
  MyNode,
  OpenRouterNodeData,
} from "@/types/flow";

const allowedScope = { ...all };
for (const key of blacklist) {
  if (Object.prototype.hasOwnProperty.call(allowedScope, key)) {
    delete allowedScope[key];
  }
}

const safeOutputMath = create(allowedScope);

function getNestedValue(obj: Record<string, unknown>, path: string): unknown {
  const parts = path
    .split(".")
    .map((p) => p.trim())
    .filter(Boolean);
  let cur: unknown = obj;
  for (const part of parts) {
    if (cur && typeof cur === "object" && part in cur) {
      cur = (cur as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  // Si el usuario escribió {{pregunta1}} y es { key, value }, devolvemos value por defecto
  if (cur && typeof cur === "object" && "value" in cur && "key" in cur) {
    return (cur as { value: unknown }).value;
  }
  return cur;
}

function interpolateVariables(
  template: string,
  answers: Record<string, unknown>,
): string {
  return template.replace(/\{\{\s*([^}]+)\s*\}\}/g, (_match, expr: string) => {
    const cleanPath = expr.trim();
    const val = getNestedValue(answers, cleanPath);
    if (val === undefined || val === null) return "";
    return typeof val === "object" ? JSON.stringify(val) : String(val);
  });
}

function resolveOutputResult(
  rawTemplate: string,
  answers: Record<string, unknown>,
): unknown {
  const trimmed = rawTemplate.trim();
  if (!trimmed) return "Flujo completado";

  // Si es una sola referencia {{pregunta1.value}} o {{pregunta1.key}}, devolver valor tipado
  const singleMatch = trimmed.match(/^\{\{\s*([^}]+)\s*\}\}$/);
  if (singleMatch) {
    const val = getNestedValue(answers, singleMatch[1].trim());
    if (val !== undefined) return val;
  }

  // Reemplazar {{ruta}} por su valor literal en expresiones (números sin comillas, strings con comillas)
  const exprCandidate = trimmed.replace(
    /\{\{\s*([^}]+)\s*\}\}/g,
    (_match, expr: string) => {
      const val = getNestedValue(answers, expr.trim());
      if (typeof val === "number" || typeof val === "boolean") {
        return String(val);
      }
      if (typeof val === "string") {
        return JSON.stringify(val);
      }
      return "null";
    },
  );

  try {
    const evaluated = safeOutputMath.evaluate(exprCandidate, {
      ...answers,
      answers,
    });
    if (
      typeof evaluated === "number" ||
      typeof evaluated === "boolean" ||
      typeof evaluated === "string"
    ) {
      return evaluated;
    }
  } catch {
    // Si no es una expresión evaluable, continuar con interpolación de texto
  }

  return interpolateVariables(trimmed, answers);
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

/**
 * Avanza la ejecución desde `fromNodeId` hasta encontrar el siguiente nodo
 * que requiera interacción (`question` o `open_router`), o hasta completar/fallar.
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

    if (cursorNode.type === "question") {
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
    } else if (cursorNode.type === "open_router") {
      const orData = cursorNode.data as OpenRouterNodeData;
      try {
        const filledPrompt = interpolateVariables(
          orData.prompt || "",
          useFlowStore.getState().answers,
        );
        const res = await fetch("/api/openrouter/execute", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            prompt: filledPrompt,
            model: orData.model,
            temperature: orData.temperature,
          }),
        });
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.error || "Error ejecutando nodo OpenRouter");
        }
        useFlowStore
          .getState()
          .setAnswer(cursorNode.id, json.data?.output ?? "");
        useFlowStore.getState().setNodeStatus(cursorNode.id, "executed");
      } catch (err) {
        const msg = (err as Error).message || "Error en nodo OpenRouter";
        // Marca el nodo en error, asigna "" y continúa el recorrido del flujo
        useFlowStore.getState().setAnswer(cursorNode.id, "");
        useFlowStore.getState().setNodeStatus(cursorNode.id, "error");
        useFlowStore.getState().setExecutionError(msg);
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
