import React from 'react';
import { register } from './types';
import type { QuestionTypeContract, BranchingProps } from './types';
import { SkipLogicSelect } from '../builder/SkipLogicSelect';

interface Choice { id: string; text: string }
interface Config { choices: Choice[] }
type Response = string[];

const MultiSelect: QuestionTypeContract<Config, Response> = {
  type: 'multi',
  label: 'Multi Select',
  description: 'Let respondents pick one or more options from a list.',
  examplePrompt: 'Which of these have you googled at 3am?',
  example: {
    choices: [
      { id: 'a', text: 'Am I a genius' },
      { id: 'b', text: 'Can dogs see ghosts' },
      { id: 'c', text: 'Is cereal soup' },
      { id: 'd', text: 'Normal amount of coffee per day' },
    ],
  },
  defaultConfig: () => ({ choices: [{ id: crypto.randomUUID(), text: 'Option 1' }] }),

  BuilderView: ({ config, onChange, branching }: { config: Config; onChange: (c: Config) => void; branching?: BranchingProps }) => {
    const [focusId, setFocusId] = React.useState<string | null>(null);

    const updateChoice = (id: string, text: string) =>
      onChange({ choices: config.choices.map(c => c.id === id ? { ...c, text } : c) });
    const addChoice = () => {
      const newId = crypto.randomUUID();
      onChange({ choices: [...config.choices, { id: newId, text: '' }] });
      setFocusId(newId);
    };
    const removeChoice = (id: string) =>
      onChange({ choices: config.choices.filter(c => c.id !== id) });

    React.useEffect(() => {
      if (!focusId) return;
      const input = document.querySelector<HTMLInputElement>(`[data-choice-id="${focusId}"]`);
      input?.focus();
      setFocusId(null);
    }, [focusId]);

    return React.createElement('div', { className: 'choice-list' },
      ...config.choices.map(c =>
        React.createElement('div', { key: c.id, className: 'choice-row' },
          React.createElement('input', {
            'data-choice-id': c.id,
            value: c.text,
            placeholder: 'Choice text',
            onChange: (e: React.ChangeEvent<HTMLInputElement>) => updateChoice(c.id, e.target.value),
          }),
          branching && React.createElement(SkipLogicSelect, {
            questionId: branching.questionId,
            choiceId: c.id,
            questions: branching.questions,
            logic: branching.logic,
            onAdd: branching.onAddRule,
            onRemove: branching.onRemoveRule,
          }),
          React.createElement('button', {
            className: 'remove-btn',
            onClick: () => removeChoice(c.id),
            disabled: config.choices.length === 1,
          }, '×'),
        )
      ),
      React.createElement('div', {
        className: 'choice-row choice-row--phantom',
        onMouseDown: (e: React.MouseEvent) => { e.preventDefault(); addChoice(); },
      },
        React.createElement('input', {
          className: 'choice-input--phantom',
          placeholder: 'Add a choice…',
          readOnly: true,
          tabIndex: -1,
        })
      ),
    );
  },

  PreviewView: ({ config, value, onChange }) => {
    const selected = value ?? [];
    const toggle = (id: string) => {
      const next = selected.includes(id) ? selected.filter(x => x !== id) : [...selected, id];
      onChange(next);
    };
    return React.createElement('div', { className: 'choice-list preview' },
      ...config.choices.map(c =>
        React.createElement('label', {
          key: c.id,
          'data-preview-choice-id': c.id,
          className: `choice-card choice-card--checkbox${selected.includes(c.id) ? ' choice-card--selected' : ''}`,
        },
          React.createElement('span', { className: 'choice-card-indicator' },
            selected.includes(c.id) && React.createElement('span', { className: 'choice-card-check' })
          ),
          React.createElement('span', { className: 'choice-card-text' }, c.text || '(empty)'),
          React.createElement('input', {
            type: 'checkbox', checked: selected.includes(c.id),
            onChange: () => toggle(c.id),
            style: { display: 'none' },
          }),
        )
      )
    );
  },

  validate: (_config, response) => (response && response.length > 0) ? null : 'Please select at least one option.',
  serialize: (config) => config,
  deserialize: (json) => json as Config,
};

register(MultiSelect);
export {};
