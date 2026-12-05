"use client";

import { useState } from "react";
import { FaSave, FaSpinner } from "react-icons/fa";

import { Exam } from "@/lib/types/exam";
import useDictionary from "@/lib/hooks/useDictionary";
import { notify } from "@/lib/utils/notify";
import { interpolate } from "@/lib/utils/interpolate";

const inputClass =
  "w-full px-4 py-2 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent";

export default function ExamFormPanel({
  initialExam,
  onError,
}: {
  initialExam: Exam;
  onError?: (message: string | null) => void;
}) {
  const { dict } = useDictionary();

  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState(initialExam.title ?? "");
  const [subtitle, setSubtitle] = useState(initialExam.subtitle ?? "");
  const [instructions, setInstructions] = useState(
    initialExam.instructions ?? "",
  );
  const [description, setDescription] = useState(initialExam.description ?? "");
  const [year, setYear] = useState(
    initialExam.year ?? new Date().getFullYear(),
  );
  const [isPublic, setIsPublic] = useState(!!initialExam.public);

  const t = dict?.exams.editExam.formPanel;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    onError?.(null);

    try {
      const res = await fetch(`/api/exams/${initialExam._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          subtitle,
          instructions,
          description,
          year,
          public: isPublic,
        }),
      });

      if (!res.ok)
        throw new Error(
          (await res.text()) || (t?.saveError ?? "Error saving exam"),
        );

      notify.success(
        interpolate(t?.saveSuccess ?? 'Exam "{title}" saved!', { title }),
        `Exam "${title}" saved!`,
      );
    } catch (err) {
      onError?.((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <form
        onSubmit={onSubmit}
        className="bg-gray-800/50 backdrop-blur border border-gray-700 rounded-lg p-6 space-y-4"
      >
        <Field label={dict?.exams.createExam.title} required>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={inputClass}
            required
          />
        </Field>

        <Field label={dict?.exams.createExam.subtitle} required>
          <input
            type="text"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            className={inputClass}
            required
          />
        </Field>

        <Field label={dict?.exams.createExam.description} required>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className={`${inputClass} resize-none`}
            required
          />
        </Field>

        <Field label={dict?.exams.createExam.instructions} required>
          <textarea
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            rows={3}
            className={`${inputClass} resize-none`}
          />
        </Field>

        <Field label={dict?.exams.createExam.year} required>
          <input
            type="number"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            min={1900}
            max={new Date().getFullYear() + 10}
            className={inputClass}
          />
        </Field>

        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={isPublic}
            onChange={(e) => setIsPublic(e.target.checked)}
            className="w-4 h-4 mt-1 bg-gray-700 border border-gray-600 rounded focus:ring-2 focus:ring-green-500"
          />
          <span>
            <span className="block text-sm font-medium text-gray-300">
              {dict?.exams.createExam.public}
            </span>
            <span className="block text-xs text-gray-500 mt-0.5">
              {dict?.exams.createExam.publicMsg}
            </span>
          </span>
        </label>

        <button
          type="submit"
          disabled={saving}
          className="w-full px-4 py-2.5 bg-green-600/50 text-gray-100 hover:bg-green-600/80 rounded-lg flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {saving ? <FaSpinner className="animate-spin" /> : <FaSave />}
          <span>{dict?.save ?? "Save"}</span>
        </button>
      </form>
    </div>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-1.5">
        {label}
        {required && " *"}
      </label>
      {children}
    </div>
  );
}
