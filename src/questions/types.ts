import type React from 'react';
import type { Question, Rule } from '../lib/types';

export interface SkipLogicExtrasProps {
  config: unknown;
  questionId: string;
  questions: Question[];
  logic: Rule[];
  onAddRule: (rule: Rule) => void;
  onRemoveRule: (questionId: string, choiceId: string) => void;
}

export interface BranchingProps {
  questionId: string;
  questions: Question[];
  logic: Rule[];
  onAddRule: (rule: Rule) => void;
  onRemoveRule: (questionId: string, choiceId: string) => void;
}

export interface QuestionTypeContract<TConfig = unknown, TResponse = unknown> {
  type: string;
  label: string;
  description: string;
  examplePrompt: string;
  example: TConfig;
  defaultConfig(): TConfig;
  BuilderView: React.FC<{ config: TConfig; onChange: (c: TConfig) => void; branching?: BranchingProps }>;
  /** Optional: rendered below BuilderView to support inline skip logic or other per-question extras */
  BuilderExtras?: React.FC<SkipLogicExtrasProps>;
  PreviewView: React.FC<{ config: TConfig; value: TResponse | null; onChange: (v: TResponse) => void }>;
  validate(config: TConfig, response: TResponse | null): string | null;
  serialize(config: TConfig): unknown;
  deserialize(json: unknown): TConfig;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const registry: Record<string, QuestionTypeContract<any, any>> = {};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const register = (q: QuestionTypeContract<any, any>) => {
  registry[q.type] = q;
};
