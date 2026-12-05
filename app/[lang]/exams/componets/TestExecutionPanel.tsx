"use client";

import { useState } from "react";
import { Play, RotateCcw, X } from "lucide-react";
import { useFlowStore } from "@/lib/stores/flowStore";
import {
  startFlowExecution,
  submitNodeAnswerAndContinue,
} from "@/lib/flow/flowEngine";
import type { QuestionNodeData } from "@/types/flow";
import useDictionary from "@/lib/hooks/useDictionary";
import { interpolate } from "@/lib/utils/interpolate";

export type QuestionAnswerPayload = {
  key: string | number;
  value: string | number;
};

type Props = {
  onClose: () => void;
};

export default function TestExecutionPanel({ onClose }: Props) {
  const { dict } = useDictionary();
  const t = dict?.exams.testExecution;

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

  const statusLabel =
    t?.status[executionStatus as keyof typeof t.status] ?? executionStatus;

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
            {t?.title ?? "Flow test mode"}
          </h3>
        </div>

        <button
          type="button"
          onClick={handleClosePanel}
          aria-label={t?.closeAria ?? "Close execution panel and stop test"}
          title={t?.closeTitle ?? "Stop and return to palette"}
          className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-700/70 cursor-pointer transition-colors"
        >
          <X size={16} />
        </button>
      </div>

      <div className="flex items-center justify-between gap-2 text-xs bg-gray-800/70 border border-gray-700 rounded-lg px-3 py-2">
        <span className="text-gray-300">
          {t?.statusLabel ?? "Status:"}{" "}
          <strong className="text-green-300">{statusLabel}</strong>
        </span>

        <button
          type="button"
          onClick={handleRestart}
          className="px-2.5 py-1 rounded bg-gray-700 hover:bg-gray-600 text-gray-100 flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <RotateCcw size={13} />
          <span>{t?.restart ?? "Restart"}</span>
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
            {interpolate(t?.currentNode ?? "Current node: {label} ({id})", {
              label: activeNode.data.label ?? "",
              id: activeNode.id,
            })}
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
                  placeholder={t?.answerPlaceholder ?? "Type a test answer..."}
                  required
                  className="w-full text-sm text-white bg-gray-900 border border-gray-600 rounded-lg p-2"
                />
              )}
            </>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-gray-300">
                {t?.contextTitle ?? "Context:"}
              </p>
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={t?.contextPlaceholder ?? "Test context..."}
                className="w-full text-sm text-white bg-gray-900 border border-gray-600 rounded-lg p-2"
              />
            </div>
          )}

          <button
            type="submit"
            className="w-full py-2 px-3 bg-green-600 hover:bg-green-500 text-white text-sm font-medium rounded-lg cursor-pointer transition-colors"
          >
            {t?.submitContinue ?? "Submit and continue"}
          </button>
        </form>
      ) : (
        <div className="text-xs text-gray-400 bg-gray-800/40 border border-gray-700/70 rounded-xl p-3">
          {executionStatus === "completed"
            ? (t?.completedMessage ??
              "Test execution finished. You can review the answers or restart.")
            : (t?.runningMessage ??
              "Watch the traversal on the canvas. Click any node to inspect its properties on the right.")}
        </div>
      )}

      <div className="flex-1 min-h-0 flex flex-col gap-1.5">
        <span className="text-xs font-medium text-gray-400">
          {t?.answersTitle ?? "Test answers and outputs:"}
        </span>
        <pre className="flex-1 text-xs bg-gray-950/90 border border-gray-800 text-emerald-300 p-2.5 rounded-xl overflow-auto">
          {JSON.stringify(answers, null, 2)}
        </pre>
      </div>
    </div>
  );
}
