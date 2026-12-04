import { cookies } from "next/headers";
import { createServerApolloClient } from "../serverClient";
import type {
  ExamResponse,
  ExamsResponse,
  MyExamsResponse,
} from "@/lib/types/exam";
import { GET_EXAM, GET_EXAMS, MY_EXAMS } from "./examQueries";

export async function getExams() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("session")?.value;

    // Create Apollo client with token (if available)
    const serverClient = createServerApolloClient(token);

    const { data } = await serverClient.query<ExamsResponse>({
      query: GET_EXAMS,
      fetchPolicy: "no-cache",
      context: {
        fetchOptions: {
          // next: { revalidate: 300 },
          next: { revalidate: 0 },
        },
      },
    });

    const exams = data?.exams || [];

    return { exams };
  } catch (error) {
    const errorObj = error as Record<string, unknown>;
    if (errorObj.code === "auth/argument-error") {
      return { exams: [], error: { message: "Invalid session", status: 401 } };
    }

    return {
      exams: [],
      error: {
        message: (error as Error).message || "Internal server error",
        status: 500,
      },
    };
  }
}

export async function getMyExams() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("session")?.value;

    // Create Apollo client with token (if available)
    const serverClient = createServerApolloClient(token);

    const { data } = await serverClient.query<MyExamsResponse>({
      query: MY_EXAMS,
      fetchPolicy: "no-cache",
      context: {
        fetchOptions: {
          next: { revalidate: 0 },
        },
      },
    });

    const exams = data?.myExams || [];

    return { exams };
  } catch (error) {
    const errorObj = error as Record<string, unknown>;
    if (errorObj.code === "auth/argument-error") {
      return { exams: [], error: { message: "Invalid session", status: 401 } };
    }

    return {
      exams: [],
      error: {
        message: (error as Error).message || "Internal server error",
        status: 500,
      },
    };
  }
}

export async function getExam(id: string) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("session")?.value;

    // Create Apollo client with token (if available)
    const serverClient = createServerApolloClient(token);

    const { data } = await serverClient.query<ExamResponse>({
      query: GET_EXAM,
      fetchPolicy: "no-cache",
      context: {
        fetchOptions: {
          // next: { revalidate: 300 },
          next: { revalidate: 0 },
        },
      },
      variables: { id },
    });

    const exam = data?.exam || null;

    return { exam };
  } catch (error) {
    const errorObj = error as Record<string, unknown>;
    if (errorObj.code === "auth/argument-error") {
      return { exam: null, error: { message: "Invalid session", status: 401 } };
    }

    return {
      exam: null,
      error: {
        message: (error as Error).message || "Internal server error",
        status: 500,
      },
    };
  }
}
