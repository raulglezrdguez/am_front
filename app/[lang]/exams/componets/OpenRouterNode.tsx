"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Sparkles } from "lucide-react";
import type { MyNode, OpenRouterNodeData } from "@/types/flow";
import { NodeStatusBadge } from "./NodeStatusBadge";

export function OpenRouterNode({ data }: NodeProps<MyNode>) {
  const nodeData = data as OpenRouterNodeData;
  const status = nodeData.status ?? "idle";

  const statusClasses: Record<string, string> = {
    idle: "border-purple-400/50",
    running: "border-amber-400 ring-2 ring-amber-400/60 animate-pulse",
    executed: "border-emerald-400 ring-2 ring-emerald-400/50",
    error: "border-red-500 ring-2 ring-red-500/70",
  };

  return (
    <div
      className={`relative px-4 py-3 rounded-xl bg-purple-700/90 text-white border-2 shadow-md min-w-[160px] ${
        statusClasses[status] ?? statusClasses.idle
      }`}
    >
      <Handle type="target" position={Position.Top} className="w-2.5 h-2.5" />
      <div className="flex items-center gap-2">
        <Sparkles size={16} className="shrink-0 text-purple-200" />
        <div className="text-left">
          <div className="text-sm font-semibold leading-tight">
            {nodeData.label || "OpenRouter"}
          </div>
          {nodeData.model && (
            <div className="text-[11px] text-purple-200/90 truncate max-w-[150px]">
              {nodeData.model}
            </div>
          )}
        </div>
      </div>
      <NodeStatusBadge status={status} />
      <Handle
        type="source"
        position={Position.Bottom}
        className="w-2.5 h-2.5"
      />
    </div>
  );
}
