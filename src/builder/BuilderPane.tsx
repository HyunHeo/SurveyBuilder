import { useState, useEffect, useRef } from 'react';
import '../questions/index';
import { registry } from '../questions/types';
import type { Question } from '../lib/types';
import { QuestionCard } from './QuestionCard';
import { AddQuestionModal } from './AddQuestionModal';
import { PreviewModal } from '../preview/PreviewModal';
import { downloadSurveyJson } from '../lib/export';
import type { SurveyStore } from '../lib/store';

interface Props {
  store: SurveyStore;
}

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

export function BuilderPane({ store }: Props) {
  const { survey, addQuestion, updateQuestion, removeQuestion, reorderQuestions,
    addLogicRule, removeLogicRule, updateSurveyName, saveSurvey } = store;

  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(null);
  const prevActiveIdRef = useRef<string | null>(null);

  // Remove empty choices (except first) when switching away from a question
  useEffect(() => {
    const prevId = prevActiveIdRef.current;
    prevActiveIdRef.current = activeQuestionId;
    if (!prevId || prevId === activeQuestionId) return;
    const prevQ = survey.questions.find(q => q.id === prevId);
    if (!prevQ || (prevQ.type !== 'single' && prevQ.type !== 'multi')) return;
    const impl = registry[prevQ.type];
    if (!impl) return;
    const cfg = impl.deserialize(prevQ) as { choices?: { id: string; text: string }[] };
    const choices = cfg?.choices;
    if (!choices || choices.length <= 1) return;
    const filtered = choices.filter((c, i) => i === 0 || c.text.trim() !== '');
    if (filtered.length < choices.length) {
      updateQuestion(prevId, { choices: filtered } as Partial<Question>);
    }
  }, [activeQuestionId, survey.questions, updateQuestion]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');

  const handleAddQuestion = (type: string) => {
    const impl = registry[type];
    if (!impl) return;
    const newId = crypto.randomUUID();
    addQuestion({
      id: newId,
      type,
      prompt: '',
      ...(impl.defaultConfig() as object),
    });
    setActiveQuestionId(newId);
  };

  const handlePublish = async () => {
    setSaveStatus('saving');
    try {
      await saveSurvey();
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch {
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    }
  };

  const publishLabel = saveStatus === 'saving' ? 'Saving…'
    : saveStatus === 'saved' ? 'Saved!'
    : saveStatus === 'error' ? 'Error'
    : 'Publish';

  return (
    <div className="builder-pane">
      <div className="toolbar">
        <input
          type="text"
          className="survey-name-input"
          value={survey.name ?? ''}
          placeholder="Survey Name"
          onChange={e => updateSurveyName(e.target.value)}
          onBlur={e => {
            const trimmed = e.target.value.trim();
            updateSurveyName(trimmed || 'Survey Name');
          }}
        />
        <div className="toolbar-actions">
          <button className="btn-secondary" onClick={() => downloadSurveyJson(survey)}>
            Export
          </button>
          <button className="btn-secondary" onClick={() => setShowPreviewModal(true)}>
            Preview
          </button>
          <button
            className="btn-primary"
            onClick={() => void handlePublish()}
            disabled={saveStatus === 'saving'}
          >
            {publishLabel}
          </button>
        </div>
      </div>

      <div className="question-list" onClick={() => setActiveQuestionId(null)}>
        {survey.questions.length === 0 && (
          <p className="empty-state">No questions yet. Click + to add one.</p>
        )}
        {survey.questions.map((q, i) => (
          <QuestionCard
            key={q.id}
            question={q}
            index={i}
            totalCount={survey.questions.length}
            questions={survey.questions}
            logic={survey.logic}
            isActive={activeQuestionId === q.id}
            onActivate={() => setActiveQuestionId(q.id)}
            onUpdate={patch => updateQuestion(q.id, patch)}
            onRemove={() => {
              removeQuestion(q.id);
              if (activeQuestionId === q.id) setActiveQuestionId(null);
            }}
            onMoveUp={() => reorderQuestions(i, i - 1)}
            onMoveDown={() => reorderQuestions(i, i + 1)}
            onAddRule={addLogicRule}
            onRemoveRule={removeLogicRule}
          />
        ))}
        <div className="add-question-row">
          <button
            className="add-question-btn"
            onClick={e => { e.stopPropagation(); setShowAddModal(true); }}
            title="Add a question"
          >
            +
          </button>
        </div>
      </div>

      {showAddModal && (
        <AddQuestionModal
          onAdd={handleAddQuestion}
          onClose={() => setShowAddModal(false)}
        />
      )}
      {showPreviewModal && (
        <PreviewModal
          store={store}
          onClose={() => setShowPreviewModal(false)}
        />
      )}
    </div>
  );
}
