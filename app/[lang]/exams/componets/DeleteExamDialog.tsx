"use client";

import * as AlertDialog from "@radix-ui/react-alert-dialog";
import * as Checkbox from "@radix-ui/react-checkbox";
import { Check } from "lucide-react";
import { useExamsStore, selectPendingExam } from "@/lib/stores/examsStore";
import { useDeleteExam } from "@/lib/hooks/useDeleteExam";

export function DeleteExamDialog() {
  const pendingExam = useExamsStore(selectPendingExam);
  const cancelDelete = useExamsStore((s) => s.cancelDelete);
  const deletingId = useExamsStore((s) => s.deletingId);
  const skipDeleteConfirm = useExamsStore((s) => s.skipDeleteConfirm);
  const setSkipDeleteConfirm = useExamsStore((s) => s.setSkipDeleteConfirm);
  const { deleteExam } = useDeleteExam();

  const open = !!pendingExam;
  const isDeleting = pendingExam ? deletingId === pendingExam._id : false;

  return (
    <AlertDialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) cancelDelete();
      }}
    >
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <AlertDialog.Content
          className="fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-green-700/60 bg-green-900 p-6 shadow-2xl focus:outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          <AlertDialog.Title className="text-lg font-semibold text-gray-100">
            Eliminar examen
          </AlertDialog.Title>

          <AlertDialog.Description className="mt-2 text-sm text-gray-300">
            ¿Deseas eliminar{" "}
            <span className="font-medium text-gray-100">
              &ldquo;{pendingExam?.title}&rdquo;
            </span>
            ? Esta acción no se puede deshacer. Solo se puede eliminar si no
            tiene estadísticas asociadas.
          </AlertDialog.Description>

          {/* --- Checkbox "no volver a preguntar" --- */}
          <div className="mt-4 flex items-center gap-2">
            <Checkbox.Root
              id="skip-delete-confirm"
              checked={skipDeleteConfirm}
              onCheckedChange={(v) => setSkipDeleteConfirm(v === true)}
              className="peer h-4 w-4 shrink-0 rounded border border-green-600 bg-green-950 data-[state=checked]:bg-green-500 data-[state=checked]:border-green-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-400 disabled:opacity-50"
              disabled={isDeleting}
            >
              <Checkbox.Indicator className="flex items-center justify-center text-green-950">
                <Check className="h-3 w-3" strokeWidth={3} />
              </Checkbox.Indicator>
            </Checkbox.Root>
            <label
              htmlFor="skip-delete-confirm"
              className="text-xs text-gray-300 peer-data-[state=checked]:text-gray-100 cursor-pointer select-none"
            >
              No volver a preguntar
            </label>
          </div>
          {/* --------------------------------------- */}

          <div className="mt-6 flex justify-end gap-3">
            <AlertDialog.Cancel asChild>
              <button
                type="button"
                disabled={isDeleting}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-green-800 hover:bg-green-700 text-gray-100 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-green-400"
              >
                Cancelar
              </button>
            </AlertDialog.Cancel>

            <AlertDialog.Action asChild>
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => pendingExam && deleteExam(pendingExam._id)}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-red-700 hover:bg-red-600 text-white disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
              >
                {isDeleting ? "Eliminando..." : "Eliminar"}
              </button>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
