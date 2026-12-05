"use client";

import { AlertCircle, Check, Loader2 } from "lucide-react";
import type { NodeStatus } from "@/types/flow";
import useDictionary from "@/lib/hooks/useDictionary";

type Props = {
  status?: NodeStatus;
};

export function NodeStatusBadge({ status = "idle" }: Props) {
  const { dict } = useDictionary();
  const t = dict?.exams.editExam.properties.nodeStatus;

  if (status === "idle") return null;

  if (status === "running") {
    return (
      <span
        aria-label={t?.runningAria ?? "Node running"}
        className="absolute -bottom-2.5 -right-2.5 w-6 h-6 rounded-full bg-amber-500 text-gray-950 border-2 border-gray-900 flex items-center justify-center shadow"
      >
        <Loader2 size={13} className="animate-spin" />
      </span>
    );
  }

  if (status === "executed") {
    return (
      <span
        aria-label={t?.executedAria ?? "Node executed"}
        className="absolute -bottom-2.5 -right-2.5 w-6 h-6 rounded-full bg-emerald-500 text-gray-950 border-2 border-gray-900 flex items-center justify-center shadow"
      >
        <Check size={13} strokeWidth={3} />
      </span>
    );
  }

  return (
    <span
      aria-label={t?.errorAria ?? "Node error"}
      className="absolute -bottom-2.5 -right-2.5 w-6 h-6 rounded-full bg-red-600 text-white border-2 border-gray-900 flex items-center justify-center shadow"
    >
      <AlertCircle size={13} strokeWidth={2.5} />
    </span>
  );
}
