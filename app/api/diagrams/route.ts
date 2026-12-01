import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

import { createServerApolloClient } from "@/lib/services/graphql/serverClient";
import {
  CREATE_DIAGRAM_MUTATION,
  getDiagram,
} from "@/lib/services/graphql/queries/diagramQueries";
import { CreateDiagramInput, Diagram } from "@/lib/types/diagram";

export async function GET(request: NextRequest) {
  try {
    const examId = request.nextUrl.searchParams.get("examId");

    if (!examId) {
      return NextResponse.json(
        { error: "examId query parameter is required" },
        { status: 400 },
      );
    }

    const { diagram, error } = await getDiagram(examId);

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status || 500 },
      );
    }

    return NextResponse.json({ data: diagram }, { status: 200 });
  } catch (error: unknown) {
    const errorObj = error as Record<string, unknown> | null;
    if (errorObj?.code === "auth/argument-error") {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 });
    }

    return NextResponse.json(
      { error: (error as Error).message || "Internal server error" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("session")?.value;

    if (!sessionCookie) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as Partial<CreateDiagramInput>;

    if (
      !body.exam ||
      !Array.isArray(body.nodes) ||
      !Array.isArray(body.edges)
    ) {
      return NextResponse.json(
        { error: "exam, nodes, and edges are required" },
        { status: 400 },
      );
    }

    const diagramInput: CreateDiagramInput = {
      exam: body.exam,
      nodes: body.nodes,
      edges: body.edges,
      ...(body.viewport ? { viewport: body.viewport } : {}),
    };

    const apolloClient = createServerApolloClient(sessionCookie);
    const result = await apolloClient.mutate({
      mutation: CREATE_DIAGRAM_MUTATION,
      variables: { input: diagramInput },
      context: {
        headers: {
          Authorization: `Bearer ${sessionCookie}`,
        },
      },
    });

    const data = result.data as { createDiagram?: Diagram } | undefined;

    if (result.error) {
      return NextResponse.json(
        { error: result.error.message || "Failed to create diagram" },
        { status: 400 },
      );
    }

    if (!data?.createDiagram) {
      return NextResponse.json(
        { error: "Failed to create diagram" },
        { status: 500 },
      );
    }

    return NextResponse.json(data.createDiagram, { status: 201 });
  } catch (error: unknown) {
    const errorObj = error as Record<string, unknown> | null;
    if (errorObj?.code === "auth/argument-error") {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 });
    }

    return NextResponse.json(
      { error: (error as Error).message || "Internal server error" },
      { status: 500 },
    );
  }
}
