import { NextRequest, NextResponse } from "next/server";
import { gql } from "@apollo/client";
import { createServerApolloClient } from "@/lib/services/graphql/serverClient";
import { getAuthToken } from "../utils";

const MY_OPENROUTER_CONFIG_QUERY = gql`
  query MyOpenRouterConfig {
    myOpenRouterConfig {
      _id
      user
      label
      hasKey
      keyHint
      defaultModel
      models
      temperature
      isActive
      updatedAt
    }
  }
`;

const UPSERT_OPENROUTER_CONFIG_MUTATION = gql`
  mutation UpsertOpenRouterConfig($input: OpenRouterConfigInput!) {
    upsertOpenRouterConfig(input: $input) {
      _id
      user
      label
      hasKey
      keyHint
      defaultModel
      models
      temperature
      isActive
      updatedAt
    }
  }
`;

const DELETE_OPENROUTER_CONFIG_MUTATION = gql`
  mutation DeleteOpenRouterConfig {
    deleteOpenRouterConfig
  }
`;

export async function GET() {
  try {
    const token = await getAuthToken();
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const client = createServerApolloClient(token);
    const { data } = await client.query<{ myOpenRouterConfig: unknown }>({
      query: MY_OPENROUTER_CONFIG_QUERY,
      context: {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        fetchOptions: { next: { revalidate: 0 } },
      },
    });
    return NextResponse.json({ data: data?.myOpenRouterConfig ?? null });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Failed to fetch OpenRouter config" },
      { status: 500 },
    );
  }
}

async function handleUpsert(req: NextRequest, statusCode: 200 | 201) {
  try {
    const body = await req.json();
    const token = await getAuthToken();
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const client = createServerApolloClient(token);
    const { data } = await client.mutate<{ upsertOpenRouterConfig: unknown }>({
      mutation: UPSERT_OPENROUTER_CONFIG_MUTATION,
      variables: { input: body },
      context: {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      },
    });
    return NextResponse.json(
      { data: data?.upsertOpenRouterConfig },
      { status: statusCode },
    );
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Failed to save OpenRouter config" },
      { status: 400 },
    );
  }
}

export async function POST(req: NextRequest) {
  return handleUpsert(req, 201);
}

export async function PUT(req: NextRequest) {
  return handleUpsert(req, 200);
}

export async function DELETE() {
  try {
    const token = await getAuthToken();
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const client = createServerApolloClient(token);
    const { data } = await client.mutate<{ deleteOpenRouterConfig: boolean }>({
      mutation: DELETE_OPENROUTER_CONFIG_MUTATION,
      context: {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      },
    });
    return NextResponse.json({
      deleted: Boolean(data?.deleteOpenRouterConfig),
    });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Failed to delete OpenRouter config" },
      { status: 500 },
    );
  }
}
