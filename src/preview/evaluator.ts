import type { Question, Rule } from '../lib/types';

export function nextQuestionId(
  currentId: string,
  answer: string,
  questions: Question[],
  logic: Rule[]
): string | null {
  const rule = logic.find(r => r.if.question === currentId && r.if.equals === answer);
  if (rule) return rule.then.goto;
  const idx = questions.findIndex(q => q.id === currentId);
  return questions[idx + 1]?.id ?? null;
}
