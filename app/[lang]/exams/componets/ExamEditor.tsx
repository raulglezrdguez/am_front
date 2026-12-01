"use client";

import { useState } from "react";
import {
  FaSave,
  FaSpinner,
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa";

import ErrorMessage from "@/components/ErrorMessage";
import { Exam } from "@/lib/types/exam";
import { toast } from "sonner";
import useDictionary from "@/lib/hooks/useDictionary";
import Diagram from "./Diagram";
import ExamFormPanel from "./ExamFormPanel";

export default function ExamEditor({
  initialExam,
}: {
  initialExam: Exam | null;
}) {
  const { dict } = useDictionary();
  const [panelOpen, setPanelOpen] = useState(true);

  if (!initialExam) return null;

  return (
    <div className="space-y-4">
      <ErrorMessageSlot />

      <div className="flex gap-4 min-h-[70vh]">
        {/* Panel del formulario — colapsable */}
        <aside
          className={[
            "transition-all duration-300 ease-in-out overflow-hidden",
            panelOpen ? "w-full max-w-md opacity-100" : "w-0 opacity-0",
          ].join(" ")}
        >
          <ExamFormPanel initialExam={initialExam} />
        </aside>

        {/* Toggle */}
        <button
          type="button"
          onClick={() => setPanelOpen((v) => !v)}
          className="self-start mt-2 px-2 py-3 bg-gray-800/70 border border-gray-700 rounded-lg text-gray-300 hover:text-white hover:bg-gray-700/70"
          aria-label={panelOpen ? "Ocultar detalles" : "Mostrar detalles"}
        >
          {panelOpen ? <FaChevronLeft /> : <FaChevronRight />}
        </button>

        {/* Diagrama — ocupa el resto */}
        <section className="flex-1 min-w-0 bg-gray-800/50 backdrop-blur border border-gray-700 rounded-lg p-4">
          <Diagram
            examId={initialExam._id}
            initialDiagram={initialExam.diagram ?? null}
            setError={() => {}}
          />
        </section>
      </div>
    </div>
  );
}

// Placeholder — en tu código real este error vive en el form y en el diagram
function ErrorMessageSlot() {
  return null;
}
