import { MyNode } from "@/types/flow";
import InputNodeProperties from "./InputNodeProperties";
import QuestionNodeProperties from "./QuestionNodeProperties";
import HttpNodeProperties from "./HttpNodeProperties";
import OutputNodeProperties from "./OutputNodeProperties";
import OpenRouterNodeProperties from "./OpenRouterNodeProperties";
import useDictionary from "@/lib/hooks/useDictionary";

type Props = { node: MyNode | null };

const NodeProperties = ({ node }: Props) => {
  const { dict } = useDictionary();
  if (node === null) return null;

  if (node.type === "input")
    return <InputNodeProperties key={node.id} id={node.id} data={node.data} />;
  if (node.type === "question")
    return (
      <QuestionNodeProperties key={node.id} id={node.id} data={node.data} />
    );
  if (node.type === "http_request")
    return <HttpNodeProperties key={node.id} id={node.id} data={node.data} />;
  if (node.type === "open_router")
    return (
      <OpenRouterNodeProperties key={node.id} id={node.id} data={node.data} />
    );
  if (node.type === "output")
    return <OutputNodeProperties key={node.id} id={node.id} data={node.data} />;

  return (
    <div className="text-gray-200 text-sm">
      {dict?.exams.editExam.properties.fallback ?? "Node Properties"}
    </div>
  );
};

export default NodeProperties;
