"use client";

import { useState } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

import ErrorMessage from "@/components/ErrorMessage";
import { Exam } from "@/lib/types/exam";
import Diagram from "./Diagram";
import ExamFormPanel from "./ExamFormPanel";
import useDictionary from "@/lib/hooks/useDictionary";

export default function ExamEditor({
  initialExam,
}: {
  initialExam: Exam | null;
}) {
  const { dict } = useDictionary();
  const [panelOpen, setPanelOpen] = useState(true);
  const [error, setError] = useState<string | null>(null);

  if (!initialExam) return null;

  return (
    <div className="space-y-4">
      {error && <ErrorMessage error={error} onClose={() => setError(null)} />}

      <div className="flex gap-4 min-h-[70vh]">
        <aside
          className={[
            "transition-all duration-300 ease-in-out overflow-hidden shrink-0",
            panelOpen ? "w-full max-w-md opacity-100" : "w-0 opacity-0",
          ].join(" ")}
        >
          <ExamFormPanel
            initialExam={initialExam}
            onError={(msg) => setError(msg || null)}
          />
        </aside>

        <button
          type="button"
          onClick={() => setPanelOpen((v) => !v)}
          className="self-start mt-2 px-2 py-3 bg-gray-800/70 border border-gray-700 rounded-lg text-gray-300 hover:text-white hover:bg-gray-700/70 shrink-0"
          aria-label={
            panelOpen
              ? (dict?.exams.hideDetails ?? "Hide details")
              : (dict?.exams.showDetails ?? "Show details")
          }
        >
          {panelOpen ? <FaChevronLeft /> : <FaChevronRight />}
        </button>

        <section className="flex-1 min-w-0 bg-gray-800/50 backdrop-blur border border-gray-700 rounded-lg p-4">
          <Diagram
            examId={initialExam._id}
            initialDiagram={initialExam.diagram ?? null}
            setError={(msg) => setError(msg || null)}
          />
        </section>
      </div>
    </div>
  );
}
