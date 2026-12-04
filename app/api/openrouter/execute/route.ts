import { NextRequest, NextResponse } from "next/server";
import { gql } from "@apollo/client";
import { createServerApolloClient } from "@/lib/services/graphql/serverClient";
import { getAuthToken } from "../../utils";

const EXECUTE_OPENROUTER_NODE_MUTATION = gql`
  mutation ExecuteOpenRouterNode($input: ExecuteOpenRouterInput!) {
    executeOpenRouterNode(input: $input) {
      output
      modelUsed
    }
  }
`;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const token = await getAuthToken();
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const client = createServerApolloClient(token);

    const { data } = await client.mutate<{
      executeOpenRouterNode: { output: string; modelUsed: string };
    }>({
      mutation: EXECUTE_OPENROUTER_NODE_MUTATION,
      variables: {
        input: {
          prompt: body.prompt,
          model: body.model || undefined,
          temperature:
            typeof body.temperature === "number" ? body.temperature : undefined,
        },
      },
      context: {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      },
    });

    return NextResponse.json({ data: data?.executeOpenRouterNode });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "OpenRouter execution failed" },
      { status: 400 },
    );
  }
}
