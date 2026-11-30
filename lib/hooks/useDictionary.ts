"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Dictionary, Lang } from "@/types/languages";
import { getDictionary } from "@/app/[lang]/dictionaries";

export default function useDictionary() {
  const [dict, setDict] = useState<Dictionary | null>(null);
  const [lang, setLang] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const params = useParams();
  const currentLang = params?.lang as string | undefined;

  useEffect(() => {
    let cancelled = false;

    const load = async (l: Lang) => {
      try {
        setLoading(true);
        const d = await getDictionary(l);
        if (cancelled) return;
        setDict(d);
        setLang(l);
      } catch (err) {
        console.error("Error loading dictionary:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load((currentLang as Lang) ?? "en");

    return () => {
      cancelled = true;
    };
  }, [currentLang]);

  return { dict, loading, lang } as const;
}
