"use client";

import { useEffect } from "react";
import { ExamsList } from "./ExamList";
import ExamListHeader from "./ExamListHeader";
import ErrorMessage from "@/components/ErrorMessage";
import { useExamsStore } from "@/lib/stores/examsStore";
import { DeleteExamDialog } from "./DeleteExamDialog";
import { Exam } from "@/lib/types/exam";

export default function ExamsPageClient({
  initialExams,
  initialError,
}: {
  initialExams: Exam[];
  initialError: { message: string; status: number } | null;
}) {
  const { exams, error, isLoading, setExams, setError, setLoading } =
    useExamsStore();

  useEffect(() => {
    setExams(initialExams);
    setError(initialError);
    setLoading(false);
  }, [initialExams, initialError, setExams, setError, setLoading]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center font-sans mt-30">
      <ExamListHeader />
      {error ? (
        <ErrorMessage error={error.message} />
      ) : (
        <ExamsList exams={exams} isLoading={isLoading} />
      )}
      <DeleteExamDialog />
    </div>
  );
}
