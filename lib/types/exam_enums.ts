export enum Operator {
  EQ = "EQ",
  NE = "NE",
  LT = "LT",
  GT = "GT",
  LTE = "LTE",
  GTE = "GTE",
}

export enum Answer {
  RADIO = "RADIO",
  TEXT = "TEXT",
  NUMBER = "NUMBER",
}

export enum Node {
  INPUT = "input",
  QUESTION = "question",
  HTTP_REQUEST = "http_request",
  GEMINI_INFO = "gemini_info",
  GEMINI = "gemini",
  OUTPUT = "output",
}
