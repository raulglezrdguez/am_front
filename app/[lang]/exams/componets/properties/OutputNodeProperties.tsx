"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import { OutputNodeData } from "@/types/flow";
import { useFlowStore } from "@/lib/stores/flowStore";
import useDictionary from "@/lib/hooks/useDictionary";

type Props = { data: OutputNodeData | null; id: string };

const inputClass =
  "text-sm text-white bg-gray-900/80 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-green-500 rounded-lg p-2 w-full";

const OutputNodeProperties = ({ data, id }: Props) => {
  const updateNodeData = useFlowStore((state) => state.updateNodeData);
  const setNodeSelected = useFlowStore((state) => state.setNodeSelected);
  const { dict } = useDictionary();

  const [nodeId, setNodeId] = useState<string>(id);
  const [label, setLabel] = useState<string>(data?.label ?? "");
  const [result, setResult] = useState<string>(data?.result ?? "");

  if (!data) return null;

  const t = dict?.exams.editExam.properties;
  const c = t?.common;

  const handleSave = () => {
    const trimmedId = nodeId.trim() || id;
    const updatedData: OutputNodeData = { ...data, label, result };
    updateNodeData(id, trimmedId, { label, result });
    setNodeSelected({
      id: trimmedId,
      type: "output",
      position: useFlowStore.getState().nodes.find((n) => n.id === trimmedId)
        ?.position ?? { x: 0, y: 0 },
      data: updatedData,
    });
  };

  return (
    <div className="flex flex-col gap-3 border border-gray-700 bg-gray-800/60 rounded-2xl p-4 text-gray-200">
      <h2 className="text-base font-semibold text-gray-100 border-b border-gray-700 pb-2">
        {t?.output.title ?? "Output Node"}
      </h2>

      <label htmlFor="output-node-id" className="block">
        <span className="block text-gray-400 text-sm mb-1">
          {c?.nodeIdLabel ?? "Node Id:"}
        </span>
        <input
          id="output-node-id"
          name="nodeId"
          type="text"
          placeholder={c?.nodeIdPlaceholder ?? "nodeId..."}
          required
          value={nodeId}
          onChange={(e) => setNodeId(e.target.value)}
          className={inputClass}
        />
      </label>

      <label htmlFor="output-node-label" className="block">
        <span className="block text-gray-400 text-sm mb-1">
          {c?.labelLabel ?? "Label:"}
        </span>
        <input
          id="output-node-label"
          name="label"
          type="text"
          placeholder={c?.labelPlaceholder ?? "label..."}
          required
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          className={inputClass}
        />
      </label>

      <label htmlFor="output-node-result" className="block">
        <span className="block text-gray-400 text-sm mb-1">
          {t?.output.resultLabel ?? "Result:"}
        </span>
        <input
          id="output-node-result"
          name="result"
          type="text"
          placeholder={t?.output.resultPlaceholder ?? "result..."}
          value={result}
          onChange={(e) => setResult(e.target.value)}
          className={inputClass}
        />
      </label>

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

export default OutputNodeProperties;
