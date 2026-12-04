import { NextResponse } from "next/server";
import { createServerApolloClient } from "@/lib/services/graphql/serverClient";
import {
  DELETE_EXAM_MUTATION,
  UPDATE_EXAM_PROPERTIES_MUTATION,
} from "@/lib/services/graphql/queries/examQueries";
import { getAuthToken } from "../../utils";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const sessionCookie = await getAuthToken();

    if (!sessionCookie) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    // const input = body;

    const inputProperties = {
      title: body.title,
      subtitle: body.subtitle,
      instructions: body.instructions,
      description: body.description,
      year: body.year,
      public: body.public,
    };

    const apolloClient = createServerApolloClient(sessionCookie);

    const result = await apolloClient.mutate({
      mutation: UPDATE_EXAM_PROPERTIES_MUTATION,
      variables: { id, input: inputProperties },
    });

    const updated =
      (
        result?.data as {
          updateExamProperties: {
            _id: string;
            title: string;
            subtitle: string;
            instructions: string;
            description: string;
            public: boolean;
            year: number;
          };
        }
      )?.updateExamProperties ?? null;

    return NextResponse.json({ data: updated });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: (err as Error)?.message ?? String(err) },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const sessionCookie = await getAuthToken();

    if (!sessionCookie) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!id) {
      return NextResponse.json({ error: "Missing exam id" }, { status: 400 });
    }

    const apolloClient = createServerApolloClient(sessionCookie);

    const result = await apolloClient.mutate({
      mutation: DELETE_EXAM_MUTATION,
      variables: { id },
    });

    const deleted =
      (
        result?.data as {
          deleteExam: { _id: string; title: string } | null;
        }
      )?.deleteExam ?? null;

    return NextResponse.json({ data: deleted });
  } catch (err: unknown) {
    const message = (err as Error)?.message ?? String(err);
    const isConflict =
      message.toLowerCase().includes("conflict") ||
      message.toLowerCase().includes("stat");

    return NextResponse.json(
      {
        error: isConflict
          ? "No se puede eliminar el examen porque tiene estadísticas asociadas."
          : message,
      },
      { status: isConflict ? 409 : 500 },
    );
  }
}
