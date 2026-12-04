import { gql } from "@apollo/client";

export const GET_EXAMS = gql`
  # query GetExams($limit: Int = 20, $offset: Int = 0) {
  #   exams(limit: $limit, offset: $offset) {
  query GetExams {
    exams {
      _id
      title
      subtitle
      instructions
      description
      public
      author {
        name
      }
      year
      diagram {
        _id
      }
    }
  }
`;

export const MY_EXAMS = gql`
  query myExams {
    myExams {
      _id
      title
      subtitle
      instructions
      description
      public
      author {
        name
      }
      year
      diagram {
        _id
      }
    }
  }
`;

export const GET_EXAM = gql`
  query GetExam($id: ID!) {
    exam(id: $id) {
      _id
      title
      subtitle
      instructions
      description
      public
      year
      author {
        name
      }
      diagram {
        _id
      }
    }
  }
`;

export const CREATE_EXAM_MUTATION = gql`
  mutation CreateExam($input: CreateExamInput!) {
    createExam(input: $input) {
      _id
      title
      subtitle
      description
      year
      public
      author {
        name
      }
    }
  }
`;

export const UPDATE_EXAM_PROPERTIES_MUTATION = gql`
  mutation updateExamProperties($id: ID!, $input: UpdateExamPropertiesInput!) {
    updateExamProperties(id: $id, input: $input) {
      _id
      title
      subtitle
      instructions
      description
      public
      year
    }
  }
`;

export const DELETE_EXAM_MUTATION = gql`
  mutation DeleteExam($id: ID!) {
    deleteExam(id: $id) {
      _id
      title
    }
  }
`;
