"use client";

import { useMemo, useState } from "react";
import { Save } from "lucide-react";
import { MyEdge } from "@/types/flow";
import { useFlowStore } from "@/lib/stores/flowStore";
import { isValidJavaScriptExpression } from "@/lib/utils/utils";
import useDictionary from "@/lib/hooks/useDictionary";
import { notify } from "@/lib/utils/notify";

type Props = { edge: MyEdge | null };

const EdgeProperties = ({ edge }: Props) => {
  const edges = useFlowStore((state) => state.edges);
  const updateEdgeData = useFlowStore((state) => state.updateEdgeData);
  const setEdgeSelected = useFlowStore((state) => state.setEdgeSelected);
  const { dict } = useDictionary();

  const currentEdge = useMemo(() => {
    if (!edge) return null;
    return edges.find((e) => e.id === edge.id) ?? edge;
  }, [edge, edges]);

  const [condition, setCondition] = useState<string>(
    currentEdge?.data?.condition ?? "",
  );

  if (!currentEdge) return null;

  const t = dict?.exams.editExam.properties.edge;

  const handleSave = () => {
    const { result } = isValidJavaScriptExpression(condition);
    if (!result) {
      notify.error(t?.invalidCondition, "Invalid condition expression!");
      return;
    }
    updateEdgeData(currentEdge.id, { condition });
    setEdgeSelected({
      ...currentEdge,
      data: { ...currentEdge.data, condition },
    });
    notify.success(t?.saveSuccess, "Edge updated!");
  };

  return (
    <div className="flex flex-col gap-3 border border-gray-700 bg-gray-800/60 rounded-2xl p-4 text-gray-200">
      <h2 className="text-base font-semibold text-gray-100 border-b border-gray-700 pb-2">
        {t?.title ?? "Edge"}
      </h2>

      <label htmlFor="edge-condition" className="block">
        <span className="block text-gray-400 text-sm mb-1">
          {t?.conditionLabel ?? "Condition:"}
        </span>
        <input
          id="edge-condition"
          name="condition"
          type="text"
          placeholder={t?.conditionPlaceholder ?? "condition..."}
          value={condition}
          onChange={(e) => setCondition(e.target.value)}
          className="text-sm text-white bg-gray-900/80 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-green-500 rounded-lg p-2 w-full"
        />
      </label>

      <button
        type="button"
        onClick={handleSave}
        className="mt-2 self-center px-4 py-2 bg-green-600 hover:bg-green-500 text-white font-medium rounded-lg flex items-center gap-2 cursor-pointer transition-colors"
      >
        <Save size={16} />
        <span>{dict?.save ?? "Save"}</span>
      </button>
    </div>
  );
};

export default EdgeProperties;
