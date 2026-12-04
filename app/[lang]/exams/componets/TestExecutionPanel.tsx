"use client";

import { useState } from "react";
import { Play, RotateCcw, X } from "lucide-react";
import { useFlowStore } from "@/lib/stores/flowStore";
import {
  startFlowExecution,
  submitNodeAnswerAndContinue,
} from "@/lib/flow/flowEngine";
import type { QuestionNodeData } from "@/types/flow";

export type QuestionAnswerPayload = {
  key: string | number;
  value: string | number;
};

type Props = {
  onClose: () => void;
};

export default function TestExecutionPanel({ onClose }: Props) {
  const nodes = useFlowStore((s) => s.nodes);
  const answers = useFlowStore((s) => s.answers);
  const currentNodeId = useFlowStore((s) => s.currentNodeId);
  const executionStatus = useFlowStore((s) => s.executionStatus);
  const executionError = useFlowStore((s) => s.executionError);
  const resetExecutionState = useFlowStore((s) => s.resetExecutionState);
  const setNodeSelected = useFlowStore((s) => s.setNodeSelected);

  const [inputValue, setInputValue] = useState<string>("");
  const [selectedOption, setSelectedOption] = useState<string>("");

  const activeNode = currentNodeId
    ? (nodes.find((n) => n.id === currentNodeId) ?? null)
    : null;

  const questionData =
    activeNode?.type === "question"
      ? (activeNode.data as QuestionNodeData)
      : null;

  const defaultOption = questionData?.options?.[0]?.value ?? "";
  const effectiveSelectedOption = selectedOption || defaultOption;

  const syncSelectedNode = () => {
    const nextId = useFlowStore.getState().currentNodeId;
    if (!nextId) return;
    const nextNode = useFlowStore.getState().nodes.find((n) => n.id === nextId);
    if (nextNode) {
      setNodeSelected(nextNode);
    }
  };

  const handleRestart = async () => {
    setInputValue("");
    setSelectedOption("");
    await startFlowExecution({ mode: "test" });
    syncSelectedNode();
  };

  const handleAnswerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeNode) return;

    if (activeNode.type === "question" && questionData) {
      let answerPayload: QuestionAnswerPayload;

      if (questionData.questionType === "number") {
        answerPayload = {
          key: 0,
          value: inputValue === "" ? 0 : Number(inputValue),
        };
      } else if (questionData.questionType === "select") {
        const chosenOpt =
          questionData.options?.find(
            (o) => o.value === effectiveSelectedOption,
          ) ?? questionData.options?.[0];
        answerPayload = {
          key: chosenOpt?.id ?? "",
          value: chosenOpt?.value ?? effectiveSelectedOption,
        };
      } else {
        answerPayload = {
          key: 0,
          value: inputValue,
        };
      }

      setInputValue("");
      setSelectedOption("");
      await submitNodeAnswerAndContinue(activeNode.id, answerPayload, {
        mode: "test",
      });
      syncSelectedNode();
    }
  };

  const handleClosePanel = () => {
    setInputValue("");
    setSelectedOption("");
    resetExecutionState();
    onClose();
  };

  return (
    <div className="flex flex-col gap-4 h-full text-gray-200">
      <div className="flex items-center justify-between border-b border-gray-700 pb-2.5">
        <div className="flex items-center gap-2">
          <Play size={16} className="text-green-400" />
          <h3 className="text-sm font-semibold text-gray-100">
            Modo prueba del flujo
          </h3>
        </div>

        <button
          type="button"
          onClick={handleClosePanel}
          aria-label="Cerrar panel de ejecución y detener prueba"
          title="Detener y volver a la paleta"
          className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-700/70 cursor-pointer transition-colors"
        >
          <X size={16} />
        </button>
      </div>

      <div className="flex items-center justify-between gap-2 text-xs bg-gray-800/70 border border-gray-700 rounded-lg px-3 py-2">
        <span className="text-gray-300">
          Estado: <strong className="text-green-300">{executionStatus}</strong>
        </span>

        <button
          type="button"
          onClick={handleRestart}
          className="px-2.5 py-1 rounded bg-gray-700 hover:bg-gray-600 text-gray-100 flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <RotateCcw size={13} />
          <span>Reiniciar</span>
        </button>
      </div>

      {executionError && (
        <div className="p-3 rounded-lg bg-red-950/70 border border-red-700 text-xs text-red-200">
          {executionError}
        </div>
      )}

      {executionStatus === "waiting_input" && activeNode ? (
        <form
          onSubmit={handleAnswerSubmit}
          className="space-y-3 bg-gray-800/60 border border-amber-500/40 rounded-xl p-3"
        >
          <div className="text-xs text-amber-300 font-medium">
            Nodo actual: {activeNode.data.label} ({activeNode.id})
          </div>

          {activeNode.type === "question" && questionData ? (
            <>
              <p className="text-sm text-white font-medium">
                {questionData.question}
              </p>

              {questionData.questionType === "select" &&
              questionData.options?.length ? (
                <select
                  value={effectiveSelectedOption}
                  onChange={(e) => setSelectedOption(e.target.value)}
                  className="w-full text-sm text-white bg-gray-900 border border-gray-600 rounded-lg p-2"
                >
                  {questionData.options.map((opt) => (
                    <option key={opt.id} value={opt.value}>
                      {opt.value}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type={
                    questionData.questionType === "number" ? "number" : "text"
                  }
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Escribe una respuesta de prueba..."
                  required
                  className="w-full text-sm text-white bg-gray-900 border border-gray-600 rounded-lg p-2"
                />
              )}
            </>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-gray-300">Contexto:</p>
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Contexto de prueba..."
                className="w-full text-sm text-white bg-gray-900 border border-gray-600 rounded-lg p-2"
              />
            </div>
          )}

          <button
            type="submit"
            className="w-full py-2 px-3 bg-green-600 hover:bg-green-500 text-white text-sm font-medium rounded-lg cursor-pointer transition-colors"
          >
            Enviar y continuar
          </button>
        </form>
      ) : (
        <div className="text-xs text-gray-400 bg-gray-800/40 border border-gray-700/70 rounded-xl p-3">
          {executionStatus === "completed"
            ? "Ejecución de prueba finalizada. Puedes revisar las respuestas o reiniciar."
            : "Observa el recorrido en el lienzo. Haz clic en cualquier nodo para inspeccionar sus propiedades a la derecha."}
        </div>
      )}

      <div className="flex-1 min-h-0 flex flex-col gap-1.5">
        <span className="text-xs font-medium text-gray-400">
          Respuestas y salidas de prueba:
        </span>
        <pre className="flex-1 text-xs bg-gray-950/90 border border-gray-800 text-emerald-300 p-2.5 rounded-xl overflow-auto">
          {JSON.stringify(answers, null, 2)}
        </pre>
      </div>
    </div>
  );
}
