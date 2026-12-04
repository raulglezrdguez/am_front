import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Exam } from "@/lib/types/exam";

export interface ExamsError {
  message: string;
  status: number;
}

interface ExamsState {
  exams: Exam[];
  isLoading: boolean;
  error: ExamsError | null;
  deletingId: string | null;
  pendingDeleteId: string | null;

  skipDeleteConfirm: boolean;

  setExams: (exams: Exam[]) => void;
  addExam: (exam: Exam) => void;
  removeExam: (examId: string) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: ExamsError | null) => void;
  setDeletingId: (id: string | null) => void;

  requestDelete: (examId: string) => void;
  cancelDelete: () => void;

  setSkipDeleteConfirm: (skip: boolean) => void;

  reset: () => void;
}

const initialState = {
  exams: [] as Exam[],
  isLoading: false,
  error: null as ExamsError | null,
  deletingId: null as string | null,
  pendingDeleteId: null as string | null,
  skipDeleteConfirm: false,
};

export const useExamsStore = create<ExamsState>()(
  persist(
    (set) => ({
      ...initialState,

      setExams: (exams) => set({ exams }),
      addExam: (exam) => set((s) => ({ exams: [exam, ...s.exams] })),
      removeExam: (examId) =>
        set((s) => ({ exams: s.exams.filter((e) => e._id !== examId) })),
      setLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error }),
      setDeletingId: (deletingId) => set({ deletingId }),

      requestDelete: (examId) => set({ pendingDeleteId: examId }),
      cancelDelete: () => set({ pendingDeleteId: null }),

      setSkipDeleteConfirm: (skipDeleteConfirm) => set({ skipDeleteConfirm }),

      reset: () =>
        set((s) => ({
          ...initialState,
          // preservamos la preferencia del usuario al resetear datos
          skipDeleteConfirm: s.skipDeleteConfirm,
        })),
    }),
    {
      name: "exams-preferences",
      // Solo persistimos la preferencia. Ni exams ni flags transitorios.
      partialize: (state) => ({ skipDeleteConfirm: state.skipDeleteConfirm }),
      version: 1, // para futuras migraciones
    },
  ),
);

export const selectPendingExam = (s: ExamsState) =>
  s.pendingDeleteId
    ? (s.exams.find((e) => e._id === s.pendingDeleteId) ?? null)
    : null;
