import type { Question, Rule } from '../lib/types';

interface Props {
  questionId: string;
  choiceId: string;
  questions: Question[];
  logic: Rule[];
  onAdd: (rule: Rule) => void;
  onRemove: (questionId: string, choiceId: string) => void;
}

export function SkipLogicSelect({ questionId, choiceId, questions, logic, onAdd, onRemove }: Props) {
  const currentIndex = questions.findIndex(q => q.id === questionId);
  const later = questions.slice(currentIndex + 1);
  const existingRule = logic.find(r => r.if.question === questionId && r.if.equals === choiceId);
  const targetId = existingRule?.then.goto ?? '';

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val === '') {
      onRemove(questionId, choiceId);
    } else {
      onAdd({ if: { question: questionId, equals: choiceId }, then: { goto: val } });
    }
  };

  const displayIndex = (id: string) => {
    const idx = questions.findIndex(q => q.id === id);
    return idx >= 0 ? `Q${idx + 1}` : id;
  };

  return (
    <span className="skip-logic-wrap">
      {existingRule && (
        <span className="skip-badge">→ {displayIndex(existingRule.then.goto)}</span>
      )}
      <select className="skip-select" value={targetId} onChange={handleChange}>
        <option value="">Continue to next…</option>
        {later.map((q, i) => (
          <option key={q.id} value={q.id}>Q{currentIndex + 2 + i}</option>
        ))}
      </select>
    </span>
  );
}
