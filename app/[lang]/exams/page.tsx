import { getMyExams } from "@/lib/services/graphql/queries/examQueries.server";
import ExamsPageClient from "./componets/ExamsPageClient";

export default async function ExamsPage() {
  const { exams, error } = await getMyExams();

  return <ExamsPageClient initialExams={exams} initialError={error ?? null} />;
}
