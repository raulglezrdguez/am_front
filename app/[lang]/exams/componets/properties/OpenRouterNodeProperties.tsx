"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import { GEMINI_MODELS, OpenRouterNodeData } from "@/types/flow";
import { useFlowStore } from "@/lib/stores/flowStore";
import useDictionary from "@/lib/hooks/useDictionary";

type Props = { data: OpenRouterNodeData | null; id: string };

const inputClass =
  "text-sm text-white bg-gray-900/80 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-green-500 rounded-lg p-2 w-full";

const OPENROUTER_PRESET_MODELS = [
  "",
  ...GEMINI_MODELS.map((m) => `google/${m}`),
];

const OpenRouterNodeProperties = ({ data, id }: Props) => {
  const updateNodeData = useFlowStore((state) => state.updateNodeData);
  const setNodeSelected = useFlowStore((state) => state.setNodeSelected);
  const { dict } = useDictionary();

  const [nodeId, setNodeId] = useState<string>(id);
  const [label, setLabel] = useState<string>(data?.label ?? "OpenRouter");
  const [prompt, setPrompt] = useState<string>(data?.prompt ?? "");
  const [model, setModel] = useState<string>(data?.model ?? "");
  const [temperature, setTemperature] = useState<number>(
    typeof data?.temperature === "number" ? data.temperature : 1.0,
  );

  if (!data) return null;

  const t = dict?.exams.editExam.properties;
  const c = t?.common;

  const handleSave = () => {
    const trimmedId = nodeId.trim() || id;
    const updatedData: OpenRouterNodeData = {
      ...data,
      label,
      prompt,
      model: model.trim() || undefined,
      temperature,
    };
    updateNodeData(id, trimmedId, {
      label: updatedData.label,
      prompt: updatedData.prompt,
      model: updatedData.model,
      temperature: updatedData.temperature,
    });
    setNodeSelected({
      id: trimmedId,
      type: "open_router",
      position: useFlowStore.getState().nodes.find((n) => n.id === trimmedId)
        ?.position ?? { x: 0, y: 0 },
      data: updatedData,
    });
  };

  return (
    <div className="flex flex-col gap-3 border border-gray-700 bg-gray-800/60 rounded-2xl p-4 text-gray-200">
      <h2 className="text-base font-semibold text-gray-100 border-b border-gray-700 pb-2">
        {t?.openRouter.title ?? "OpenRouter Node"}
      </h2>

      <label htmlFor="openrouter-node-id" className="block">
        <span className="block text-gray-400 text-sm mb-1">
          {c?.nodeIdLabel ?? "Node Id:"}
        </span>
        <input
          id="openrouter-node-id"
          name="nodeId"
          type="text"
          value={nodeId}
          onChange={(e) => setNodeId(e.target.value)}
          className={inputClass}
        />
      </label>

      <label htmlFor="openrouter-node-label" className="block">
        <span className="block text-gray-400 text-sm mb-1">
          {c?.labelLabel ?? "Label:"}
        </span>
        <input
          id="openrouter-node-label"
          name="label"
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          className={inputClass}
        />
      </label>

      <label htmlFor="openrouter-node-prompt" className="block">
        <span className="block text-gray-400 text-sm mb-1">
          {t?.openRouter.promptLabel ?? "Prompt:"}
        </span>
        <textarea
          id="openrouter-node-prompt"
          name="prompt"
          rows={5}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={
            t?.openRouter.promptPlaceholder ??
            "Use {{node_id}} to interpolate responses..."
          }
          className={inputClass}
        />
      </label>

      <label htmlFor="openrouter-node-model" className="block">
        <span className="block text-gray-400 text-sm mb-1">
          {t?.openRouter.modelLabel ?? "Model (empty = use profile default):"}
        </span>
        <select
          id="openrouter-node-model"
          name="model"
          value={
            OPENROUTER_PRESET_MODELS.includes(model) ? model : "__custom__"
          }
          onChange={(e) => {
            if (e.target.value !== "__custom__") setModel(e.target.value);
          }}
          className="w-full text-white bg-gray-900 border border-gray-600 px-3 py-2 rounded-lg mb-2"
        >
          {OPENROUTER_PRESET_MODELS.map((m) => (
            <option key={m || "__default__"} value={m}>
              {m || (t?.openRouter.modelDefaultOption ?? "Profile default")}
            </option>
          ))}
          <option value="__custom__">
            {t?.openRouter.modelCustomOption ?? "Custom..."}
          </option>
        </select>
        <input
          type="text"
          value={model}
          onChange={(e) => setModel(e.target.value)}
          placeholder={
            t?.openRouter.modelPlaceholder ?? "e.g. google/gemini-2.5-flash"
          }
          className={inputClass}
        />
      </label>

      <label htmlFor="openrouter-node-temperature" className="block">
        <div className="flex justify-between items-center mb-1">
          <span className="text-sm font-medium text-gray-300">
            {t?.openRouter.temperatureLabel ?? "Temperature"}
          </span>
          <span className="text-xs font-mono bg-gray-700 text-gray-100 px-2 py-0.5 rounded-full">
            {temperature.toFixed(2)}
          </span>
        </div>
        <input
          id="openrouter-node-temperature"
          name="temperature"
          type="range"
          min={0}
          max={2}
          step={0.05}
          value={temperature}
          onChange={(e) => setTemperature(parseFloat(e.target.value))}
          className="w-full accent-green-500 cursor-pointer"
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

export default OpenRouterNodeProperties;
