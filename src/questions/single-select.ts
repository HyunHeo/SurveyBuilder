import React from 'react';
import { register } from './types';
import type { QuestionTypeContract, BranchingProps } from './types';
import { SkipLogicSelect } from '../builder/SkipLogicSelect';

interface Choice { id: string; text: string }
interface Config { choices: Choice[] }
type Response = string;

const SingleSelect: QuestionTypeContract<Config, Response> = {
  type: 'single',
  label: 'Single Select',
  description: 'Let respondents pick exactly one option from a list.',
  examplePrompt: 'What is your 3am spirit animal?',
  example: {
    choices: [
      { id: 'a', text: 'Raccoon' },
      { id: 'b', text: 'Gremlin' },
      { id: 'c', text: 'Feral cat' },
      { id: 'd', text: 'Void starer' },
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
    const name = React.useId();
    return React.createElement('div', { className: 'choice-list preview' },
      ...config.choices.map(c =>
        React.createElement('label', {
          key: c.id,
          'data-preview-choice-id': c.id,
          className: `choice-card choice-card--radio${value === c.id ? ' choice-card--selected' : ''}`,
        },
          React.createElement('span', { className: 'choice-card-indicator' },
            value === c.id && React.createElement('span', { className: 'choice-card-check' })
          ),
          React.createElement('span', { className: 'choice-card-text' }, c.text || '(empty)'),
          React.createElement('input', {
            type: 'radio', name, checked: value === c.id,
            onChange: () => onChange(c.id),
            style: { display: 'none' },
          }),
        )
      )
    );
  },

  validate: (_config, response) => response ? null : 'Please select an option.',
  serialize: (config) => config,
  deserialize: (json) => json as Config,
};

register(SingleSelect);
export {};
