import { gql } from "@apollo/client";
import { cookies } from "next/headers";
import { createServerApolloClient } from "../serverClient";
import { DiagramByExamResponse } from "@/lib/types/diagram";

export const DIAGRAM_BY_EXAM_QUERY = gql`
  query DiagramByExam($examId: ID!) {
    diagramByExam(examId: $examId) {
      _id
      nodes {
        id
        type
        position {
          x
          y
        }
        data
      }
      edges {
        id
        source
        target
        type
        data
      }
      viewport {
        x
        y
        zoom
      }
      createdAt
      updatedAt
    }
  }
`;

export const CREATE_DIAGRAM_MUTATION = gql`
  mutation CreateDiagram($input: CreateDiagramInput!) {
    createDiagram(input: $input) {
      _id
      nodes {
        id
        type
        position {
          x
          y
        }
        data
      }
      edges {
        id
        source
        target
        type
        data
      }
      viewport {
        x
        y
        zoom
      }
      createdAt
      updatedAt
    }
  }
`;

export const UPDATE_DIAGRAM_MUTATION = gql`
  mutation UpdateDiagram($id: ID!, $input: UpdateDiagramInput!) {
    updateDiagram(id: $id, input: $input) {
      _id
      nodes {
        id
        type
        position {
          x
          y
        }
        data
      }
      edges {
        id
        source
        target
        type
        data
      }
      viewport {
        x
        y
        zoom
      }
      createdAt
      updatedAt
    }
  }
`;

export async function getDiagram(examId: string) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("session")?.value;

    const serverClient = createServerApolloClient(token);

    const { data } = await serverClient.query<DiagramByExamResponse>({
      query: DIAGRAM_BY_EXAM_QUERY,
      context: {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        fetchOptions: {
          next: { revalidate: 0 },
        },
      },
      variables: { examId },
    });

    const diagram = data?.diagramByExam || null;

    return { diagram };
  } catch (error) {
    const errorObj = error as Record<string, unknown> | null;
    if (errorObj?.code === "auth/argument-error") {
      return {
        diagram: null,
        error: { message: "Invalid session", status: 401 },
      };
    }

    return {
      diagram: null,
      error: {
        message: (error as Error).message || "Internal server error",
        status: 500,
      },
    };
  }
}
