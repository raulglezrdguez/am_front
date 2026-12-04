"use client";

import { useEffect, useState } from "react";
import { KeyRound, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAuthStore } from "@/lib/stores/user";
import useDictionary from "@/lib/hooks/useDictionary";

type OpenRouterConfigData = {
  _id: string;
  label: string;
  hasKey: boolean;
  keyHint: string;
  defaultModel: string;
  models: string[];
  temperature: number;
  isActive: boolean;
};

export default function ProfilePage() {
  const { dict, lang } = useDictionary();
  const { isAuthenticated, getUserData } = useAuthStore();
  const userData = getUserData();

  const [config, setConfig] = useState<OpenRouterConfigData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [apiKey, setApiKey] = useState("");
  const [label, setLabel] = useState("Default OpenRouter");
  const [defaultModel, setDefaultModel] = useState("google/gemini-2.5-flash");
  const [modelsText, setModelsText] = useState(
    "google/gemini-2.5-flash\ngoogle/gemini-2.5-pro",
  );
  const [temperature, setTemperature] = useState(1.0);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadConfig() {
      setLoading(true);
      try {
        const res = await fetch("/api/openrouter");
        const json = await res.json();
        if (active && res.ok && json.data) {
          const cfg: OpenRouterConfigData = json.data;
          setConfig(cfg);
          setLabel(cfg.label || "Default OpenRouter");
          setDefaultModel(cfg.defaultModel || "google/gemini-2.5-flash");
          setModelsText((cfg.models || []).join("\n"));
          setTemperature(
            typeof cfg.temperature === "number" ? cfg.temperature : 1.0,
          );
          setIsActive(Boolean(cfg.isActive));
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadConfig();
    return () => {
      active = false;
    };
  }, [lang]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const models = modelsText
        .split(/[\n,]/)
        .map((m) => m.trim())
        .filter(Boolean);

      const method = config ? "PUT" : "POST";
      const payload: Record<string, unknown> = {
        label,
        defaultModel,
        models,
        temperature,
        isActive,
      };
      if (apiKey.trim()) {
        payload.key = apiKey.trim();
      }

      const res = await fetch("/api/openrouter", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Error guardando configuración");
      }

      setConfig(json.data);
      setApiKey("");
      toast.success("Configuración de OpenRouter guardada");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/openrouter", { method: "DELETE" });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(json.error || "Error eliminando configuración");
      }
      setConfig(null);
      setApiKey("");
      toast.success("Configuración eliminada");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen pt-28 pb-12 px-4 max-w-2xl mx-auto text-gray-100">
      <div className="bg-gray-900/80 border border-gray-700 rounded-2xl p-6 space-y-6">
        <div className="border-b border-gray-700 pb-4">
          <h1 className="text-2xl font-bold">{dict?.header.profile}</h1>
          <p className="text-sm text-gray-400 mt-1">
            {isAuthenticated && userData
              ? `Usuario: ${userData.displayName || userData.email}`
              : "Configura tus valores por defecto de OpenRouter para los exámenes."}
          </p>
          {config?.hasKey && (
            <p className="text-xs text-emerald-400 mt-1">
              Clave activa registrada: {config.keyHint}
            </p>
          )}
        </div>

        {loading ? (
          <p className="text-sm text-gray-400">{dict?.loading}</p>
        ) : (
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-300 mb-1">
                OpenRouter API Key{" "}
                {config?.hasKey ? "(dejar vacío para mantener actual)" : ""}
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="sk-or-v1-..."
                  required={!config?.hasKey}
                  className="w-full bg-gray-950 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white"
                />
                <KeyRound
                  size={16}
                  className="absolute right-3 top-2.5 text-gray-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-1">
                Etiqueta
              </label>
              <input
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className="w-full bg-gray-950 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-1">
                Modelo por defecto (si el nodo no especifica uno)
              </label>
              <input
                type="text"
                value={defaultModel}
                onChange={(e) => setDefaultModel(e.target.value)}
                placeholder="google/gemini-2.5-flash"
                className="w-full bg-gray-950 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-1">
                Modelos por defecto en orden de fallback (uno por línea o
                separados por coma)
              </label>
              <textarea
                rows={4}
                value={modelsText}
                onChange={(e) => setModelsText(e.target.value)}
                className="w-full bg-gray-950 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white font-mono"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm text-gray-300 mb-1">
                <span>Temperatura por defecto</span>
                <span className="font-mono">{temperature.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={2}
                step={0.05}
                value={temperature}
                onChange={(e) => setTemperature(parseFloat(e.target.value))}
                className="w-full accent-green-500"
              />
            </div>

            <label className="flex items-center gap-2 text-sm text-gray-300">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="rounded accent-green-500"
              />
              <span>Configuración activa</span>
            </label>

            <div className="flex items-center justify-between pt-2">
              {config ? (
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={saving}
                  className="px-4 py-2 rounded-lg bg-red-800/70 hover:bg-red-700 text-white text-sm flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Trash2 size={15} />
                  <span>{dict?.delete}</span>
                </button>
              ) : (
                <div />
              )}

              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-lg bg-green-600 hover:bg-green-500 text-white text-sm font-medium flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Save size={15} />
                <span>{saving ? dict?.saving : dict?.save}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
