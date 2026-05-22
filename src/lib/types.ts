export interface Choice {
  id: string;
  text: string;
}

export interface Row {
  id: string;
  text: string;
}

export interface Column {
  id: string;
  text: string;
}

export interface Question {
  id: string;
  type: string;
  prompt: string;
  choices?: Choice[];
  rows?: Row[];
  columns?: Column[];
  [key: string]: unknown;
}

export interface Rule {
  if: { question: string; equals: string };
  then: { goto: string };
}

export interface SurveyDefinition {
  name?: string;
  questions: Question[];
  logic: Rule[];
}
