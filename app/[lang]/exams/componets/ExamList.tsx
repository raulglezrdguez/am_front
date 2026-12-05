"use client";

import { Exam } from "@/lib/types/exam";
import Link from "next/link";
import EmptyExamsState from "./EmptyExamsState";
import { useExamsStore } from "@/lib/stores/examsStore";
import { useDeleteExam } from "@/lib/hooks/useDeleteExam";
import useDictionary from "@/lib/hooks/useDictionary";

export function ExamsList({
  exams,
  isLoading = false,
}: {
  exams: Exam[];
  isLoading?: boolean;
}) {
  const { dict } = useDictionary();
  const deletingId = useExamsStore((s) => s.deletingId);
  const requestDelete = useExamsStore((s) => s.requestDelete);
  const skipDeleteConfirm = useExamsStore((s) => s.skipDeleteConfirm);
  const { deleteExam } = useDeleteExam();

  const handleDeleteClick = (examId: string) => {
    if (skipDeleteConfirm) {
      // Variante B: saltamos el diálogo, pero el hook ya hace optimistic + rollback + toast
      void deleteExam(examId);
    } else {
      requestDelete(examId);
    }
  };

  if (isLoading && (!exams || exams.length === 0)) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 p-6 w-full max-w-7xl">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-44 rounded-xl bg-green-900/40 animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (!exams || exams.length === 0) {
    return <EmptyExamsState />;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 p-6 w-full max-w-7xl">
      {exams.map((exam) => {
        const isDeleting = deletingId === exam._id;
        return (
          <article
            key={exam._id}
            className="group relative flex flex-col justify-between rounded-xl bg-green-800/80 border border-green-700/60 shadow-sm hover:shadow-xl hover:border-green-500/70 transition-all duration-200 focus-within:ring-2 focus-within:ring-green-400/70"
          >
            <Link
              href={`exams/${exam._id}`}
              aria-label={`Abrir examen ${exam.title}`}
              className="absolute inset-0 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-green-300"
            />

            <div className="relative p-6 pointer-events-none">
              <div className="flex justify-between items-start mb-3 gap-4">
                <h3
                  className="text-lg font-semibold text-gray-100 truncate flex-1 leading-snug"
                  title={exam.title}
                >
                  {exam.title}
                </h3>
                <button
                  type="button"
                  onClick={() => handleDeleteClick(exam._id)}
                  disabled={isDeleting || !!deletingId}
                  aria-label={`Eliminar examen ${exam.title}`}
                  className="relative z-10 pointer-events-auto shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium bg-red-800/70 hover:bg-red-700 text-white disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                >
                  {isDeleting ? dict?.deleting : dict?.delete}
                </button>
              </div>

              {exam.year && (
                <p
                  className="text-green-200/90 text-xs font-medium uppercase tracking-wide mb-1 truncate"
                  title={exam.year.toString()}
                >
                  {exam.year}
                </p>
              )}
              {exam.subtitle && (
                <p
                  className="text-gray-300 text-sm mb-2 line-clamp-1"
                  title={exam.subtitle}
                >
                  {exam.subtitle}
                </p>
              )}
              <p className="text-gray-200 text-sm mb-4 line-clamp-2">
                {exam.description}
              </p>

              <div className="flex items-center gap-3 text-sm text-gray-300 truncate border-t border-green-700/50 pt-3">
                {exam.author?.name && (
                  <span className="truncate font-medium">
                    {exam.author.name}
                  </span>
                )}
                {exam.author?.email && (
                  <span className="text-xs text-gray-400 truncate">
                    {exam.author.email}
                  </span>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
