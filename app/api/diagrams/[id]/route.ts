import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

import { createServerApolloClient } from "@/lib/services/graphql/serverClient";
import { UPDATE_DIAGRAM_MUTATION } from "@/lib/services/graphql/queries/diagramQueries";
import { Diagram, UpdateDiagramInput } from "@/lib/types/diagram";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("session")?.value;

    if (!sessionCookie) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as Partial<UpdateDiagramInput>;

    const input: UpdateDiagramInput = {
      ...(body.nodes !== undefined ? { nodes: body.nodes } : {}),
      ...(body.edges !== undefined ? { edges: body.edges } : {}),
      ...(body.viewport !== undefined ? { viewport: body.viewport } : {}),
    };

    const apolloClient = createServerApolloClient(sessionCookie);
    const result = await apolloClient.mutate({
      mutation: UPDATE_DIAGRAM_MUTATION,
      variables: { id, input },
      context: {
        headers: {
          Authorization: `Bearer ${sessionCookie}`,
        },
      },
    });

    const updated =
      (result.data as { updateDiagram?: Diagram } | undefined)?.updateDiagram ??
      null;

    if (result.error) {
      return NextResponse.json(
        { error: result.error.message || "Failed to update diagram" },
        { status: 400 },
      );
    }

    if (!updated) {
      return NextResponse.json(
        { error: "Failed to update diagram" },
        { status: 500 },
      );
    }

    return NextResponse.json({ data: updated }, { status: 200 });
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
