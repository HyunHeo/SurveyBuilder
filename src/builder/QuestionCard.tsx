import { useRef, useEffect, useState } from 'react';
import { registry } from '../questions/types';
import type { Question, Rule } from '../lib/types';
import type { BranchingProps } from '../questions/types';

interface Props {
  question: Question;
  index: number;
  totalCount: number;
  questions: Question[];
  logic: Rule[];
  isActive: boolean;
  onActivate: () => void;
  onUpdate: (patch: Partial<Question>) => void;
  onRemove: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onAddRule: (rule: Rule) => void;
  onRemoveRule: (questionId: string, choiceId: string) => void;
}

const BRANCHING_TYPES = new Set(['single', 'multi']);

export function QuestionCard({
  question, index, totalCount, questions, logic,
  isActive, onActivate,
  onUpdate, onRemove, onMoveUp, onMoveDown, onAddRule, onRemoveRule,
}: Props) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  // Stores what to focus after the card becomes active ('prompt' or a choice ID)
  const pendingFocusRef = useRef<'prompt' | string | null>(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [branchingEnabled, setBranchingEnabled] = useState(() =>
    logic.some(r => r.if.question === question.id)
  );

  // Auto-size textarea when card activates
  useEffect(() => {
    if (!isActive || !textareaRef.current) return;
    const el = textareaRef.current;
    el.style.height = 'auto';
    el.style.height = el.scrollHeight + 'px';
  }, [isActive, question.prompt]);

  // Apply pending focus target after the card switches to active
  useEffect(() => {
    if (!isActive) return;
    const target = pendingFocusRef.current;
    if (!target) return;
    pendingFocusRef.current = null;
    if (target === 'prompt') {
      const el = textareaRef.current;
      if (el) {
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      }
    } else {
      document.querySelector<HTMLInputElement>(`[data-choice-id="${target}"]`)?.focus();
    }
  }, [isActive]);

  useEffect(() => {
    if (!menuOpen) return;
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [menuOpen]);

  const impl = registry[question.type];
  if (!impl) return <div className="question-card error">Unknown type: {question.type}</div>;

  const config = impl.deserialize(question);
  const PreviewView = impl.PreviewView;
  const supportsBranching = BRANCHING_TYPES.has(question.type);

  const cardActions = (
    <div className="card-actions">
      <button
        onClick={e => { e.stopPropagation(); onMoveUp(); }}
        disabled={index === 0}
        title="Move up"
      >↑</button>
      <button
        onClick={e => { e.stopPropagation(); onMoveDown(); }}
        disabled={index === totalCount - 1}
        title="Move down"
      >↓</button>
      {supportsBranching && (
        <div className="card-menu-wrap" ref={menuRef}>
          <button
            className="card-menu-btn"
            onClick={e => {
              e.stopPropagation();
              if (!isActive) { onActivate(); return; }
              setMenuOpen(o => !o);
            }}
            title="Branching options"
          >⋮</button>
          {isActive && menuOpen && (
            <div className="card-menu-popover">
              <label className="toggle-row">
                <span>Branch based on answer</span>
                <input
                  type="checkbox"
                  checked={branchingEnabled}
                  onChange={e => {
                    const on = e.target.checked;
                    setBranchingEnabled(on);
                    if (!on) {
                      const cfg = impl.deserialize(question) as { choices?: { id: string }[] };
                      (cfg.choices ?? []).forEach(c => onRemoveRule(question.id, c.id));
                    }
                  }}
                />
              </label>
            </div>
          )}
        </div>
      )}
      <button
        className="remove-btn"
        onClick={e => { e.stopPropagation(); onRemove(); }}
        title="Delete"
      >×</button>
    </div>
  );

  if (!isActive) {
    return (
      <div
        className="question-card question-card--inactive"
        onClick={e => {
          e.stopPropagation();
          // Focus whichever choice card was clicked (if any)
          const choiceEl = (e.target as HTMLElement).closest('[data-preview-choice-id]') as HTMLElement | null;
          const choiceId = choiceEl?.dataset.previewChoiceId;
          if (choiceId) pendingFocusRef.current = choiceId;
          onActivate();
        }}
      >
        <div className="card-header">
          <span className="question-id-badge">Q{index + 1}</span>
          <span
            className="inactive-prompt"
            onClick={e => {
              e.stopPropagation();
              pendingFocusRef.current = 'prompt';
              onActivate();
            }}
          >
            {question.prompt || 'Question'}
          </span>
          {cardActions}
        </div>
        <PreviewView config={config} value={null} onChange={() => {}} />
      </div>
    );
  }

  const branching: BranchingProps | undefined = branchingEnabled ? {
    questionId: question.id,
    questions,
    logic,
    onAddRule,
    onRemoveRule,
  } : undefined;

  const Extras = impl.BuilderExtras;
  return (
    <div className="question-card question-card--active" onClick={e => e.stopPropagation()}>
      <div className="card-header">
        <span className="question-id-badge">Q{index + 1}</span>
        <textarea
          ref={textareaRef}
          className="prompt-input"
          value={question.prompt}
          placeholder="Question"
          rows={1}
          onInput={e => {
            const el = e.currentTarget;
            el.style.height = 'auto';
            el.style.height = el.scrollHeight + 'px';
          }}
          onChange={e => onUpdate({ prompt: e.target.value })}
        />
        {cardActions}
      </div>
      <impl.BuilderView
        config={config}
        onChange={newConfig => onUpdate(newConfig as Partial<Question>)}
        branching={branching}
      />
      {Extras && (
        <div className="builder-extras">
          <Extras
            config={config}
            questionId={question.id}
            questions={questions}
            logic={logic}
            onAddRule={onAddRule}
            onRemoveRule={onRemoveRule}
          />
        </div>
      )}
    </div>
  );
}
