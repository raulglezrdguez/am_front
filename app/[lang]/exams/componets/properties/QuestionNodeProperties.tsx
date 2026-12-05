"use client";

import { useState } from "react";
import { Check, Save, XCircle } from "lucide-react";
import {
  QUESTION_TYPES,
  QuestionNodeData,
  QuestionOption,
  QuestionType,
} from "@/types/flow";
import { useFlowStore } from "@/lib/stores/flowStore";
import useDictionary from "@/lib/hooks/useDictionary";

type Props = { data: QuestionNodeData | null; id: string };

const inputClass =
  "text-sm text-white bg-gray-900/80 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-green-500 rounded-lg p-2 w-full";

const QuestionNodeProperties = ({ data, id }: Props) => {
  const updateNodeData = useFlowStore((state) => state.updateNodeData);
  const setNodeSelected = useFlowStore((state) => state.setNodeSelected);
  const { dict } = useDictionary();

  const [nodeId, setNodeId] = useState<string>(id);
  const [question, setQuestion] = useState<string>(data?.question ?? "");
  const [questionType, setQuestionType] = useState<QuestionType>(
    (data?.questionType as QuestionType) || "text",
  );
  const [options, setOptions] = useState<QuestionOption[]>(data?.options ?? []);
  const [newId, setNewId] = useState<string>("");
  const [newValue, setNewValue] = useState<string>("");

  if (!data) return null;

  const t = dict?.exams.editExam.properties;
  const c = t?.common;

  const handleSave = () => {
    const trimmedId = nodeId.trim() || id;
    const updatedData: QuestionNodeData = {
      ...data,
      question,
      questionType,
      options: questionType === "select" ? options : undefined,
    };
    updateNodeData(id, trimmedId, {
      question: updatedData.question,
      questionType: updatedData.questionType,
      options: updatedData.options,
    });
    setNodeSelected({
      id: trimmedId,
      type: "question",
      position: useFlowStore.getState().nodes.find((n) => n.id === trimmedId)
        ?.position ?? { x: 0, y: 0 },
      data: updatedData,
    });
  };

  const setOption = (optId: string, nextId: string, nextValue: string) => {
    setOptions((prev) =>
      prev.map((opt) =>
        opt.id === optId ? { ...opt, id: nextId, value: nextValue } : opt,
      ),
    );
  };

  const removeOption = (optId: string) => {
    setOptions((prev) => prev.filter((opt) => opt.id !== optId));
  };

  const addOption = () => {
    if (!newId.trim() || !newValue.trim()) return;
    setOptions((prev) => [
      ...prev,
      { id: newId.trim(), value: newValue.trim() },
    ]);
    setNewId("");
    setNewValue("");
  };

  return (
    <div className="flex flex-col gap-3 border border-gray-700 bg-gray-800/60 rounded-2xl p-4 text-gray-200">
      <h2 className="text-base font-semibold text-gray-100 border-b border-gray-700 pb-2">
        {t?.question.title ?? "Question Node"}
      </h2>

      <label htmlFor="question-node-id" className="block">
        <span className="block text-gray-400 text-sm mb-1">
          {c?.nodeIdLabel ?? "Node Id:"}
        </span>
        <input
          id="question-node-id"
          name="nodeId"
          type="text"
          placeholder={c?.nodeIdPlaceholder ?? "nodeId..."}
          required
          value={nodeId}
          onChange={(e) => setNodeId(e.target.value)}
          className={inputClass}
        />
      </label>

      <label htmlFor="question-node-text" className="block">
        <span className="block text-gray-400 text-sm mb-1">
          {t?.question.questionLabel ?? "Question:"}
        </span>
        <input
          id="question-node-text"
          name="question"
          type="text"
          placeholder={t?.question.questionPlaceholder ?? "question..."}
          required
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          className={inputClass}
        />
      </label>

      <label htmlFor="question-node-type" className="block">
        <span className="block text-gray-400 text-sm mb-1">
          {t?.question.questionTypeLabel ?? "Question type:"}
        </span>
        <select
          id="question-node-type"
          name="questionType"
          value={questionType}
          onChange={(e) => setQuestionType(e.target.value as QuestionType)}
          className="w-full text-white bg-gray-900 border border-gray-600 px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          {QUESTION_TYPES.map((qt) => (
            <option key={qt} value={qt} className="bg-gray-900 text-white">
              {qt}
            </option>
          ))}
        </select>
      </label>

      {questionType === "select" && (
        <div className="space-y-2 pt-1">
          <h3 className="text-sm font-medium text-gray-300">
            {t?.question.optionsTitle ?? "Options"}
          </h3>
          {options.map((opt, idx) => (
            <div key={`${opt.id}-${idx}`} className="flex items-center gap-2">
              <input
                type="text"
                placeholder={t?.question.optionIdPlaceholder ?? "id..."}
                value={opt.id}
                onChange={(e) => setOption(opt.id, e.target.value, opt.value)}
                className={`${inputClass} max-w-16`}
              />
              <input
                type="text"
                placeholder={t?.question.optionValuePlaceholder ?? "value..."}
                value={opt.value}
                onChange={(e) => setOption(opt.id, opt.id, e.target.value)}
                className={inputClass}
              />
              <button
                type="button"
                onClick={() => removeOption(opt.id)}
                className="p-2 text-red-400 hover:text-red-200 cursor-pointer"
                aria-label={c?.removeOptionAria ?? "Remove option"}
              >
                <XCircle size={16} />
              </button>
            </div>
          ))}

          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder={t?.question.optionIdPlaceholder ?? "id..."}
              value={newId}
              onChange={(e) => setNewId(e.target.value)}
              className={`${inputClass} max-w-16`}
            />
            <input
              type="text"
              placeholder={t?.question.optionValuePlaceholder ?? "value..."}
              value={newValue}
              onChange={(e) => setNewValue(e.target.value)}
              className={inputClass}
            />
            <button
              type="button"
              onClick={addOption}
              className="p-2 text-green-400 hover:text-green-200 cursor-pointer"
              aria-label={c?.addOptionAria ?? "Add option"}
            >
              <Check size={16} />
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={handleSave}
        aria-label={c?.saveAriaLabel ?? "Save node properties"}
        className="mt-2 self-center px-4 py-2 bg-green-600 hover:bg-green-500 text-white font-medium rounded-lg flex items-center gap-2 cursor-pointer transition-colors"
      >
        <Save size={16} />
        <span>{dict?.save ?? "Save"}</span>
      </button>
    </div>
  );
};

export default QuestionNodeProperties;
