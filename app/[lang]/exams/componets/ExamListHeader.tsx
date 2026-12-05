"use client";

import Link from "next/link";
import useDictionary from "@/lib/hooks/useDictionary";

import * as Switch from "@radix-ui/react-switch";
import { useExamsStore } from "@/lib/stores/examsStore";

export function SkipConfirmToggle() {
  const { dict } = useDictionary();
  const skipDeleteConfirm = useExamsStore((s) => s.skipDeleteConfirm);
  const setSkipDeleteConfirm = useExamsStore((s) => s.setSkipDeleteConfirm);

  return (
    <div className="flex items-center gap-2 m-10">
      <Switch.Root
        id="skip-delete-confirm-header"
        checked={skipDeleteConfirm}
        onCheckedChange={setSkipDeleteConfirm}
        className="peer h-5 w-9 rounded-full bg-green-800 data-[state=checked]:bg-green-500 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-green-400"
      >
        <Switch.Thumb className="block h-4 w-4 translate-x-0.5 rounded-full bg-white transition-transform data-[state=checked]:translate-x-[18px]" />
      </Switch.Root>
      <label
        htmlFor="skip-delete-confirm-header"
        className="text-xs text-gray-300 cursor-pointer select-none"
      >
        {dict?.exams.skipConfirmLabel ?? "Don't ask before deleting"}
      </label>
    </div>
  );
}

export default function ExamListHeader() {
  const { dict } = useDictionary();

  return (
    <div className="flex flex-col justify-between items-center mb-6">
      <h1 className="text-3xl font-bold text-gray-100 mb-5">
        {dict?.exams.title || "Exams"}
      </h1>

      <SkipConfirmToggle />

      <Link
        href={"exams/new"}
        className="px-4 py-2 bg-green-600/50 text-green-100 rounded-lg hover:bg-green-700 flex items-center gap-2"
      >
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 4v16m8-8H4"
          />
        </svg>
        {dict?.exams.newExam || "Create exam"}
      </Link>
    </div>
  );
}
