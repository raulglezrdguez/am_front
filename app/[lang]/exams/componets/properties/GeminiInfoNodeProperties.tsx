"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import { GeminiInfoNodeData } from "@/types/flow";
import { useFlowStore } from "@/lib/stores/flowStore";
import useDictionary from "@/lib/hooks/useDictionary";

type Props = { data: GeminiInfoNodeData | null; id: string };

const inputClass =
  "text-sm text-white bg-gray-900/80 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-green-500 rounded-lg p-2 w-full";

const GeminiInfoNodeProperties = ({ data, id }: Props) => {
  const updateNodeData = useFlowStore((state) => state.updateNodeData);
  const setNodeSelected = useFlowStore((state) => state.setNodeSelected);
  const { dict } = useDictionary();

  const [nodeId, setNodeId] = useState<string>(id);
  const [label, setLabel] = useState<string>(data?.label ?? "");

  if (!data) return null;

  const handleSave = () => {
    const trimmedId = nodeId.trim() || id;
    const updatedData: GeminiInfoNodeData = { ...data, label };

    updateNodeData(id, trimmedId, { label });
    setNodeSelected({
      id: trimmedId,
      type: "gemini_info",
      position: useFlowStore.getState().nodes.find((n) => n.id === trimmedId)
        ?.position ?? { x: 0, y: 0 },
      data: updatedData,
    });
  };

  return (
    <div className="flex flex-col gap-3 border border-gray-700 bg-gray-800/60 rounded-2xl p-4 text-gray-200">
      <h2 className="text-base font-semibold text-gray-100 border-b border-gray-700 pb-2">
        Gemini Info Node
      </h2>

      <label htmlFor="gemini-info-node-id" className="block">
        <span className="block text-gray-400 text-sm mb-1">Node Id:</span>
        <input
          id="gemini-info-node-id"
          name="nodeId"
          type="text"
          placeholder="nodeId..."
          required
          value={nodeId}
          onChange={(e) => setNodeId(e.target.value)}
          className={inputClass}
        />
      </label>

      <label htmlFor="gemini-info-node-label" className="block">
        <span className="block text-gray-400 text-sm mb-1">Label:</span>
        <input
          id="gemini-info-node-label"
          name="label"
          type="text"
          placeholder="label..."
          required
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          className={inputClass}
        />
      </label>

      <button
        type="button"
        onClick={handleSave}
        aria-label="Save node properties"
        className="mt-2 self-center px-4 py-2 bg-green-600 hover:bg-green-500 text-white font-medium rounded-lg flex items-center gap-2 cursor-pointer transition-colors"
      >
        <Save size={16} />
        <span>{dict?.save ?? "Save"}</span>
      </button>

      <p className="mt-1 text-xs text-gray-400 border-t border-gray-700 pt-2">
        This node provides information for Gemini Nodes. It does not have
        configurable properties.
      </p>
    </div>
  );
};

export default GeminiInfoNodeProperties;
