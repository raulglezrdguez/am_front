"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
} from "@xyflow/react";
import { FaPlay, FaSave, FaSpinner } from "react-icons/fa";
import { notify } from "@/lib/utils/notify";

import "@xyflow/react/dist/style.css";
import "./diagram-flow.css";

import useDictionary from "@/lib/hooks/useDictionary";
import { Diagram as DiagramType } from "@/lib/types/diagram";
import { useFlowStore } from "@/lib/stores/flowStore";
import { startFlowExecution } from "@/lib/flow/flowEngine";
import type { MyEdge, MyNode, MyNodeType } from "@/types/flow";

import { InputNode } from "./InputNode";
import { OutputNode } from "./OutputNode";
import { QuestionNode } from "./QuestionNode";
import { HttpNode } from "./HttpNode";
import NodePalette from "./icons/NodePalette";
import Properties from "./properties/Properties";
import TestExecutionPanel from "./TestExecutionPanel";
import { OpenRouterNode } from "./OpenRouterNode";

const nodeTypes = {
  input: InputNode,
  question: QuestionNode,
  http_request: HttpNode,
  open_router: OpenRouterNode,
  output: OutputNode,
};

function FlowCanvas() {
  const { screenToFlowPosition } = useReactFlow();

  const nodes = useFlowStore((state) => state.nodes);
  const edges = useFlowStore((state) => state.edges);
  const viewport = useFlowStore((state) => state.viewport);
  const traversedEdgeIds = useFlowStore((state) => state.traversedEdgeIds);
  const nodeSelected = useFlowStore((state) => state.nodeSelected);
  const edgeSelected = useFlowStore((state) => state.edgeSelected);

  const setNodeSelected = useFlowStore((state) => state.setNodeSelected);
  const setEdgeSelected = useFlowStore((state) => state.setEdgeSelected);
  const setViewport = useFlowStore((state) => state.setViewport);
  const onNodesChange = useFlowStore((state) => state.onNodesChange);
  const onEdgesChange = useFlowStore((state) => state.onEdgesChange);
  const onConnect = useFlowStore((state) => state.onConnect);
  const addNode = useFlowStore((state) => state.addNode);

  const styledEdges = useMemo<MyEdge[]>(
    () =>
      edges.map((edge) => {
        const isTraversed = traversedEdgeIds.includes(edge.id);
        return {
          ...edge,
          animated: isTraversed,
          style: isTraversed
            ? { stroke: "#22c55e", strokeWidth: 3 }
            : edge.style,
        };
      }),
    [edges, traversedEdgeIds],
  );

  const handleNodeClick = useCallback(
    (_: React.MouseEvent, node: MyNode) => {
      if (node.id === nodeSelected?.id) setNodeSelected(null);
      else setNodeSelected(node);
    },
    [setNodeSelected, nodeSelected],
  );

  const handleEdgeClick = useCallback(
    (_: React.MouseEvent, edge: MyEdge) => {
      if (edgeSelected?.id === edge.id) setEdgeSelected(null);
      else setEdgeSelected(edge);
    },
    [setEdgeSelected, edgeSelected],
  );

  const handlePaneClick = useCallback(() => {
    setNodeSelected(null);
    setEdgeSelected(null);
  }, [setNodeSelected, setEdgeSelected]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();

      const type = e.dataTransfer.getData(
        "application/reactflow",
      ) as MyNodeType;
      if (!type) return;

      if (type === "input" && nodes.some((n) => n.type === "input")) {
        return;
      }

      const position = screenToFlowPosition({
        x: e.clientX,
        y: e.clientY,
      });

      addNode({ type, position });
    },
    [screenToFlowPosition, addNode, nodes],
  );

  const handleNodesDelete = useCallback(() => {
    setNodeSelected(null);
    setEdgeSelected(null);
  }, [setNodeSelected, setEdgeSelected]);

  const handleEdgesDelete = useCallback(() => {
    setEdgeSelected(null);
  }, [setEdgeSelected]);

  return (
    <div className="lg:col-span-6 h-full min-h-[560px] bg-black border border-gray-700 rounded-lg overflow-hidden [&_.react-flow__node]:bg-transparent! [&_.react-flow__node]:border-0! [&_.react-flow__node]:p-0! [&_.react-flow__node]:min-w-0!">
      <ReactFlow
        nodes={nodes}
        edges={styledEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        onNodeClick={handleNodeClick}
        onEdgeClick={handleEdgeClick}
        onPaneClick={handlePaneClick}
        onViewportChange={setViewport}
        snapToGrid
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onNodesDelete={handleNodesDelete}
        onEdgesDelete={handleEdgesDelete}
        defaultViewport={viewport}
      >
        <Background
          color="#fff"
          style={{ background: "#333" }}
          variant={BackgroundVariant.Dots}
          size={2}
        />
        <MiniMap />
        <Controls />
      </ReactFlow>
    </div>
  );
}

type Props = {
  examId: string;
  initialDiagram?: DiagramType | null;
  setError: (error: string) => void;
};

export default function Diagram({
  examId,
  initialDiagram = null,
  setError,
}: Props) {
  const { dict } = useDictionary();
  const t = dict?.exams.editExam.diagram;
  const hydrateDiagram = useFlowStore((state) => state.hydrateDiagram);
  const resetFlow = useFlowStore((state) => state.resetFlow);
  const resetExecutionState = useFlowStore(
    (state) => state.resetExecutionState,
  );
  const nodes = useFlowStore((state) => state.nodes);
  const edges = useFlowStore((state) => state.edges);
  const viewport = useFlowStore((state) => state.viewport);

  const [diagram, setDiagram] = useState<DiagramType | null>(initialDiagram);
  const [loadingDiagram, setLoadingDiagram] = useState(true);
  const [savingDiagram, setSavingDiagram] = useState(false);
  const [isRunningPanelOpen, setIsRunningPanelOpen] = useState(false);

  const setErrorRef = useRef(setError);
  useEffect(() => {
    setErrorRef.current = setError;
  }, [setError]);

  useEffect(() => {
    let active = true;

    async function loadOrInitDiagram() {
      if (!examId) return;
      setLoadingDiagram(true);

      try {
        const res = await fetch(
          `/api/diagrams?examId=${encodeURIComponent(examId)}`,
        );
        const json = await res.json();
        if (!res.ok) {
          throw new Error(
            json.error || t?.loadError || "Error loading diagram",
          );
        }

        let currentDiagram: DiagramType | null = json.data ?? null;

        if (!currentDiagram) {
          const createRes = await fetch("/api/diagrams", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              exam: examId,
              nodes: [],
              edges: [],
            }),
          });
          const createdJson = await createRes.json();
          if (!createRes.ok) {
            throw new Error(
              createdJson.error || t?.initError || "Error initializing diagram",
            );
          }
          currentDiagram = createdJson;
        }

        if (active && currentDiagram) {
          setDiagram(currentDiagram);
          hydrateDiagram({
            nodes: (currentDiagram.nodes as MyNode[]) ?? [],
            edges: (currentDiagram.edges as MyEdge[]) ?? [],
            viewport: currentDiagram.viewport ?? null,
          });
        }
      } catch (err) {
        if (active) {
          setErrorRef.current(
            (err as Error).message || t?.loadError || "Error loading diagram",
          );
        }
      } finally {
        if (active) {
          setLoadingDiagram(false);
        }
      }
    }

    loadOrInitDiagram();

    return () => {
      active = false;
    };
  }, [examId, hydrateDiagram, t]);

  useEffect(() => {
    return () => {
      resetFlow();
    };
  }, [resetFlow]);

  const handleRunTest = async () => {
    setIsRunningPanelOpen(true);
    await startFlowExecution({ mode: "test" });
  };

  const handleCloseExecutionPanel = () => {
    resetExecutionState();
    setIsRunningPanelOpen(false);
  };

  const handleSaveDiagram = async () => {
    if (!diagram?._id) return;
    setSavingDiagram(true);
    setErrorRef.current("");

    try {
      const res = await fetch(`/api/diagrams/${diagram._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nodes,
          edges,
          viewport,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || t?.saveError || "Failed to save diagram");
      }

      if (json.data) {
        setDiagram(json.data);
      }
      notify.success(t?.saveSuccess, "Diagram saved!");
    } catch (err) {
      const message =
        (err as Error).message || t?.saveError || "Failed to save diagram";
      setErrorRef.current(message);
    } finally {
      setSavingDiagram(false);
    }
  };

  return (
    <div className="space-y-4 h-full flex flex-col" data-exam-id={examId}>
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-gray-100">
          {dict?.exams.editExam.diagram.title || "Diagram"}
        </h2>

        <div className="flex items-center gap-2">
          {!isRunningPanelOpen && (
            <button
              type="button"
              onClick={handleRunTest}
              disabled={loadingDiagram || nodes.length === 0}
              className="px-4 py-2 bg-blue-600/70 text-gray-100 hover:cursor-pointer hover:bg-blue-600 rounded-lg flex items-center gap-2 disabled:opacity-50 transition-colors"
            >
              <FaPlay size={14} />
              <span>{t?.run ?? "Run"}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleSaveDiagram}
            disabled={!diagram?._id || savingDiagram || loadingDiagram}
            className="px-4 py-2 bg-green-600/50 text-gray-100 hover:cursor-pointer hover:bg-green-600/80 rounded-lg flex items-center gap-2 disabled:opacity-50 transition-colors"
          >
            {savingDiagram ? (
              <FaSpinner className="animate-spin" />
            ) : (
              <FaSave />
            )}
            <span>{dict?.save ?? "Save"}</span>
          </button>
        </div>
      </div>

      {loadingDiagram ? (
        <div className="flex-1 flex items-center justify-center gap-2 text-gray-400 py-6">
          <FaSpinner className="animate-spin" />
          <span>{dict?.loading || "Loading..."}</span>
        </div>
      ) : (
        <div className="flex-1 min-h-0">
          <ReactFlowProvider>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-full min-h-[560px]">
              <aside className="lg:col-span-3 bg-gray-900/60 border border-gray-700 rounded-lg p-3 overflow-y-auto">
                <Properties />
              </aside>

              <FlowCanvas />

              <aside className="lg:col-span-3 bg-gray-900/60 border border-gray-700 rounded-lg p-3 overflow-y-auto">
                {isRunningPanelOpen ? (
                  <TestExecutionPanel onClose={handleCloseExecutionPanel} />
                ) : (
                  <NodePalette />
                )}
              </aside>
            </div>
          </ReactFlowProvider>
        </div>
      )}
    </div>
  );
}
