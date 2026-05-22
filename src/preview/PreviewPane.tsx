import { useState } from 'react';
import { registry } from '../questions/types';
import { nextQuestionId } from './evaluator';
import type { SurveyStore } from '../lib/store';

interface Props {
  store: SurveyStore;
  hideToolbar?: boolean;
}

export function PreviewPane({ store, hideToolbar }: Props) {
  const { survey } = store;
  const questions = survey.questions;
  const firstId = questions[0]?.id ?? null;

  // Ordered list of question IDs visited (respects branching)
  const [stack, setStack] = useState<string[]>(firstId ? [firstId] : []);
  const [pos, setPos] = useState(0);
  const [responses, setResponses] = useState<Record<string, unknown>>({});
  const [done, setDone] = useState(false);

  // Sync: if current question no longer exists (deleted in builder), reset
  const currentId = stack[pos] ?? null;
  const currentExists = !!currentId && questions.some(q => q.id === currentId);
  const needsReset =
    (questions.length === 0 && stack.length > 0) ||
    (questions.length > 0 && !!currentId && !currentExists);

  if (needsReset) {
    setStack(firstId ? [firstId] : []);
    setPos(0);
    if (done) setDone(false);
  }

  const restart = () => {
    setStack(firstId ? [firstId] : []);
    setPos(0);
    setResponses({});
    setDone(false);
  };

  const effectiveId = needsReset ? firstId : currentId;
  const current = questions.find(q => q.id === effectiveId);
  const impl = current ? registry[current.type] : null;
  const currentIndex = questions.findIndex(q => q.id === effectiveId);

  const isLastQuestion = !!effectiveId &&
    nextQuestionId(effectiveId, '', questions, survey.logic) === null;
  const currentAnswered = !!current && responses[current.id] !== undefined;

  const canGoBack = pos > 0;
  const canGoForward = pos < stack.length - 1;

  const handleAnswer = (value: unknown) => {
    if (!current) return;
    const newResponses = { ...responses, [current.id]: value };
    setResponses(newResponses);

    const answerStr = typeof value === 'string' ? value : '';
    const nextId = nextQuestionId(current.id, answerStr, questions, survey.logic);
    if (nextId !== null) {
      // Truncate forward history and push the new destination
      const newStack = [...stack.slice(0, pos + 1), nextId];
      setStack(newStack);
      setPos(newStack.length - 1);
    }
    // If nextId is null we're on the last question — submit becomes enabled
  };

  return (
    <div className="preview-pane">
      {!hideToolbar && (
        <div className="toolbar">
          <h2>Preview</h2>
          <button className="btn-secondary" onClick={restart}>Restart</button>
        </div>
      )}

      {questions.length === 0 && (
        <p className="empty-state">Add questions in the builder to preview them here.</p>
      )}

      {questions.length > 0 && done && (
        <div className="survey-complete">
          <p>Survey complete.</p>
          <button className="btn-primary" onClick={restart}>Start over</button>
        </div>
      )}

      {questions.length > 0 && !done && current && impl && (
        <div className="question-preview">
          <div className="preview-header">
            <span className="question-id-badge">Q{currentIndex + 1}</span>
            <span className="preview-progress">{currentIndex + 1} / {questions.length}</span>
            <div className="preview-nav">
              <button
                className="preview-nav-btn"
                onClick={() => setPos(p => p - 1)}
                disabled={!canGoBack}
                title="Previous question"
              >←</button>
              <button
                className="preview-nav-btn"
                onClick={() => setPos(p => p + 1)}
                disabled={!canGoForward}
                title="Next question"
              >→</button>
            </div>
          </div>
          <p className="preview-prompt">{current.prompt || 'Question'}</p>
          <impl.PreviewView
            config={impl.deserialize(current)}
            value={(responses[current.id] ?? null) as never}
            onChange={handleAnswer}
          />
          {isLastQuestion && (
            <button
              className="btn-primary preview-submit-btn"
              disabled={!currentAnswered}
              onClick={() => setDone(true)}
            >
              Submit
            </button>
          )}
        </div>
      )}
    </div>
  );
}
