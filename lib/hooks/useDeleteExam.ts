import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useExamsStore } from "@/lib/stores/examsStore";

export function useDeleteExam() {
  const router = useRouter();
  const { setDeletingId, removeExam, cancelDelete } = useExamsStore();

  const deleteExam = async (examId: string) => {
    const state = useExamsStore.getState();
    if (state.deletingId) return; // ya hay uno en curso

    // Cerramos el diálogo inmediatamente para no bloquear la UI durante el fetch
    cancelDelete();

    const snapshot = state.exams;
    setDeletingId(examId);
    removeExam(examId); // optimistic

    try {
      const res = await fetch(`/api/exams/${encodeURIComponent(examId)}`, {
        method: "DELETE",
      });
      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        // rollback
        useExamsStore.getState().setExams(snapshot);
        toast.error(
          json.error ||
            "No se pudo eliminar el examen. Verifica si tiene estadísticas asociadas.",
        );
        return;
      }

      toast.success("Examen eliminado.");
      router.refresh();
    } catch (err) {
      useExamsStore.getState().setExams(snapshot);
      toast.error((err as Error)?.message || "Error al eliminar el examen.");
    } finally {
      setDeletingId(null);
    }
  };

  return { deleteExam };
}
