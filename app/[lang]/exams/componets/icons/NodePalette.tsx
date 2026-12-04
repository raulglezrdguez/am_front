"use client";

import React from "react";
import { Play, HelpCircle, Globe, Flag } from "lucide-react";
import { OpenRouterNodeIcon, QuestionNodeIcon } from "./NodeIcons";
import type { MyNodeType } from "@/types/flow";
import NodeIconWrapper from "./NodeIconWrapper";

const PALETTE_ITEMS: Array<{
  type: MyNodeType;
  label: string;
  color: string;
  renderIcon?: () => React.ReactNode;
  lucideIcon?: React.ReactNode;
}> = [
  {
    type: "input",
    label: "Start",
    color: "#10b981",
    lucideIcon: <Play size={15} className="text-white fill-white" />,
  },
  {
    type: "question",
    label: "Question",
    color: "#f97316",
    renderIcon: () => <QuestionNodeIcon />,
  },
  {
    type: "http_request",
    label: "HTTP",
    color: "#8b5cf6",
    lucideIcon: <Globe size={16} className="text-white" />,
  },
  {
    type: "open_router",
    label: "OpenRouter",
    color: "#7e22ce",
    renderIcon: () => <OpenRouterNodeIcon />,
  },
  {
    type: "output",
    label: "End",
    color: "#6b7280",
    lucideIcon: <Flag size={15} className="text-white" />,
  },
];

export default function NodePalette() {
  const handleDragStart = (
    event: React.DragEvent<HTMLDivElement>,
    nodeType: MyNodeType,
  ) => {
    event.dataTransfer.setData("application/reactflow", nodeType);
    event.dataTransfer.effectAllowed = "copy";
  };

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-gray-200 border-b border-gray-700 pb-2">
        Nodos
      </h3>
      <div className="grid grid-cols-2 gap-2">
        {PALETTE_ITEMS.map((item) => (
          <div
            key={item.type}
            draggable
            onDragStart={(e) => handleDragStart(e, item.type)}
            className="flex items-center justify-center rounded-xl bg-gray-800/60 hover:bg-gray-800 border border-gray-700/80 p-1 transition-colors"
          >
            {item.renderIcon ? (
              item.renderIcon()
            ) : (
              <NodeIconWrapper color={item.color} label={item.label}>
                {item.lucideIcon}
              </NodeIconWrapper>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
