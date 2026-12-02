"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import { GEMINI_MODELS, GeminiModel, GeminiNodeData } from "@/types/flow";
import { useFlowStore } from "@/lib/stores/flowStore";
import useDictionary from "@/lib/hooks/useDictionary";

type Props = { data: GeminiNodeData | null; id: string };

const inputClass =
  "text-sm text-white bg-gray-900/80 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-green-500 rounded-lg p-2 w-full";

const GeminiNodeProperties = ({ data, id }: Props) => {
  const updateNodeData = useFlowStore((state) => state.updateNodeData);
  const setNodeSelected = useFlowStore((state) => state.setNodeSelected);
  const { dict } = useDictionary();

  const [nodeId, setNodeId] = useState<string>(id);
  const [label, setLabel] = useState<string>(data?.label ?? "");
  const [prompt, setPrompt] = useState<string>(data?.prompt ?? "");
  const [model, setModel] = useState<GeminiModel>(
    (data?.model as GeminiModel) || GEMINI_MODELS[0],
  );
  const [temperature, setTemperature] = useState<number>(
    data?.temperature ?? 1.0,
  );

  if (!data) return null;

  const handleSave = () => {
    const trimmedId = nodeId.trim() || id;
    const updatedData: GeminiNodeData = {
      ...data,
      label,
      prompt,
      model,
      temperature,
    };

    updateNodeData(id, trimmedId, { label, prompt, model, temperature });
    setNodeSelected({
      id: trimmedId,
      type: "gemini",
      position: useFlowStore.getState().nodes.find((n) => n.id === trimmedId)
        ?.position ?? { x: 0, y: 0 },
      data: updatedData,
    });
  };

  return (
    <div className="flex flex-col gap-3 border border-gray-700 bg-gray-800/60 rounded-2xl p-4 text-gray-200">
      <h2 className="text-base font-semibold text-gray-100 border-b border-gray-700 pb-2">
        Gemini Node
      </h2>

      <label htmlFor="gemini-node-id" className="block">
        <span className="block text-gray-400 text-sm mb-1">Node Id:</span>
        <input
          id="gemini-node-id"
          name="nodeId"
          type="text"
          placeholder="nodeId..."
          required
          value={nodeId}
          onChange={(e) => setNodeId(e.target.value)}
          className={inputClass}
        />
      </label>

      <label htmlFor="gemini-node-label" className="block">
        <span className="block text-gray-400 text-sm mb-1">Label:</span>
        <input
          id="gemini-node-label"
          name="label"
          type="text"
          placeholder="label..."
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          className={inputClass}
        />
      </label>

      <label htmlFor="gemini-node-prompt" className="block">
        <span className="block text-gray-400 text-sm mb-1">Prompt:</span>
        <textarea
          id="gemini-node-prompt"
          name="prompt"
          placeholder="prompt..."
          required
          rows={6}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          className={inputClass}
        />
      </label>

      <label htmlFor="gemini-node-model" className="block">
        <span className="block text-gray-400 text-sm mb-1">Model:</span>
        <select
          id="gemini-node-model"
          name="model"
          value={model}
          onChange={(e) => setModel(e.target.value as GeminiModel)}
          className="w-full text-white bg-gray-900 border border-gray-600 px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          {GEMINI_MODELS.map((m) => (
            <option key={m} value={m} className="bg-gray-900 text-white">
              {m}
            </option>
          ))}
        </select>
      </label>

      <label htmlFor="gemini-node-temperature" className="block">
        <div className="flex justify-between items-center mb-1">
          <span className="text-sm font-medium text-gray-300">Temperature</span>
          <span className="text-xs font-mono bg-gray-700 text-gray-100 px-2 py-0.5 rounded-full">
            {temperature.toFixed(2)}
          </span>
        </div>
        <input
          id="gemini-node-temperature"
          name="temperature"
          type="range"
          value={temperature}
          min={0.0}
          max={2.0}
          step={0.01}
          onChange={(e) => setTemperature(parseFloat(e.target.value))}
          className="w-full accent-green-500 cursor-pointer"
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
    </div>
  );
};

export default GeminiNodeProperties;
