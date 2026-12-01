import { User } from "./user";
import { Diagram } from "./diagram";

export type CreateExamInput = {
  title: string;
  subtitle: string;
  instructions: string;
  description: string;
  year: number;
  public: boolean;
};

export type UpdateExamPropertiesInput = {
  title?: string;
  subtitle?: string;
  instructions?: string;
  description?: string;
  author?: string;
  year?: number;
  public?: boolean;
};

export interface Exam {
  _id: string;
  title: string;
  subtitle: string;
  instructions: string;
  description: string;
  author: User;
  year: number;
  public: boolean;
  diagram?: Diagram | null;
  createdAt: string;
  updatedAt: string;
}

export interface ExamsResponse {
  exams: Exam[];
}

export interface ExamResponse {
  exam: Exam;
}

export interface MyExamsResponse {
  myExams: Exam[];
}
