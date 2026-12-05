"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import {
  HTTP_METHODS,
  HttpMethod,
  HttpNodeData,
  RESPONSE_TYPES,
  ResponseType,
} from "@/types/flow";
import { useFlowStore } from "@/lib/stores/flowStore";
import useDictionary from "@/lib/hooks/useDictionary";

type Props = { data: HttpNodeData | null; id: string };

const inputClass =
  "text-sm text-white bg-gray-900/80 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-green-500 rounded-lg p-2 w-full";

const HttpNodeProperties = ({ data, id }: Props) => {
  const updateNodeData = useFlowStore((state) => state.updateNodeData);
  const setNodeSelected = useFlowStore((state) => state.setNodeSelected);
  const { dict } = useDictionary();

  const [nodeId, setNodeId] = useState<string>(id);
  const [label, setLabel] = useState<string>(data?.label ?? "");
  const [endpoint, setEndpoint] = useState<string>(data?.endpoint ?? "");
  const [method, setMethod] = useState<HttpMethod>(data?.method || "GET");
  const [responseType, setResponseType] = useState<ResponseType>(
    data?.responseType || "json",
  );

  if (!data) return null;

  const t = dict?.exams.editExam.properties;
  const c = t?.common;

  const handleSave = () => {
    const trimmedId = nodeId.trim() || id;
    const updatedData: HttpNodeData = {
      ...data,
      label,
      endpoint,
      method,
      responseType,
    };
    updateNodeData(id, trimmedId, { label, endpoint, method, responseType });
    setNodeSelected({
      id: trimmedId,
      type: "http_request",
      position: useFlowStore.getState().nodes.find((n) => n.id === trimmedId)
        ?.position ?? { x: 0, y: 0 },
      data: updatedData,
    });
  };

  return (
    <div className="flex flex-col gap-3 border border-gray-700 bg-gray-800/60 rounded-2xl p-4 text-gray-200">
      <h2 className="text-base font-semibold text-gray-100 border-b border-gray-700 pb-2">
        {t?.http.title ?? "HTTP Node"}
      </h2>

      <label htmlFor="http-node-id" className="block">
        <span className="block text-gray-400 text-sm mb-1">
          {c?.nodeIdLabel ?? "Node Id:"}
        </span>
        <input
          id="http-node-id"
          name="nodeId"
          type="text"
          placeholder={c?.nodeIdPlaceholder ?? "nodeId..."}
          required
          value={nodeId}
          onChange={(e) => setNodeId(e.target.value)}
          className={inputClass}
        />
      </label>

      <label htmlFor="http-node-label" className="block">
        <span className="block text-gray-400 text-sm mb-1">
          {c?.labelLabel ?? "Label:"}
        </span>
        <input
          id="http-node-label"
          name="label"
          type="text"
          placeholder={c?.labelPlaceholder ?? "label..."}
          required
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          className={inputClass}
        />
      </label>

      <label htmlFor="http-node-endpoint" className="block">
        <span className="block text-gray-400 text-sm mb-1">
          {t?.http.endpointLabel ?? "Endpoint:"}
        </span>
        <input
          id="http-node-endpoint"
          name="endpoint"
          type="text"
          placeholder={t?.http.endpointPlaceholder ?? "endpoint..."}
          required
          value={endpoint}
          onChange={(e) => setEndpoint(e.target.value)}
          className={inputClass}
        />
      </label>

      <label htmlFor="http-node-method" className="block">
        <span className="block text-gray-400 text-sm mb-1">
          {t?.http.methodLabel ?? "Method:"}
        </span>
        <select
          id="http-node-method"
          name="method"
          value={method}
          onChange={(e) => setMethod(e.target.value as HttpMethod)}
          className="w-full text-white bg-gray-900 border border-gray-600 px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          {HTTP_METHODS.map((m) => (
            <option key={m} value={m} className="bg-gray-900 text-white">
              {m}
            </option>
          ))}
        </select>
      </label>

      <label htmlFor="http-node-response-type" className="block">
        <span className="block text-gray-400 text-sm mb-1">
          {t?.http.responseTypeLabel ?? "Response type:"}
        </span>
        <select
          id="http-node-response-type"
          name="responseType"
          value={responseType}
          onChange={(e) => setResponseType(e.target.value as ResponseType)}
          className="w-full text-white bg-gray-900 border border-gray-600 px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          {RESPONSE_TYPES.map((rt) => (
            <option key={rt} value={rt} className="bg-gray-900 text-white">
              {rt}
            </option>
          ))}
        </select>
      </label>

      <button
        type="button"
        onClick={handleSave}
        aria-label={c?.saveAriaLabel ?? "Save node properties"}
        className="mt-2 self-center px-4 py-2 bg-green-600 hover:bg-green-500 text-white font-medium rounded-lg flex items-center gap-2 cursor-pointer transition-colors"
      >
        <Save size={16} />
        <span>{dict?.save ?? "Save"}</span>
      </button>
    </div>
  );
};

export default HttpNodeProperties;
