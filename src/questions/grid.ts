import React from 'react';
import { register } from './types';
import type { QuestionTypeContract } from './types';

interface Row { id: string; text: string }
interface Column { id: string; text: string }
interface Config { rows: Row[]; columns: Column[] }
type Response = Record<string, string>;

const Grid: QuestionTypeContract<Config, Response> = {
  type: 'grid',
  label: 'Grid',
  description: 'Ask respondents to rate or select across rows and columns.',
  examplePrompt: 'Rate your morning routine',
  example: {
    rows: [
      { id: 'r1', text: 'Wake up' },
      { id: 'r2', text: 'Make coffee' },
      { id: 'r3', text: 'Find keys' },
    ],
    columns: [
      { id: 'c1', text: 'Easy' },
      { id: 'c2', text: 'Chaotic' },
      { id: 'c3', text: 'Send help' },
    ],
  },
  defaultConfig: () => ({
    rows: [{ id: crypto.randomUUID(), text: 'Row 1' }],
    columns: [{ id: crypto.randomUUID(), text: 'Col 1' }, { id: crypto.randomUUID(), text: 'Col 2' }],
  }),

  BuilderView: ({ config, onChange }) => {
    const updateRow = (id: string, text: string) =>
      onChange({ ...config, rows: config.rows.map(r => r.id === id ? { ...r, text } : r) });
    const addRow = () =>
      onChange({ ...config, rows: [...config.rows, { id: crypto.randomUUID(), text: '' }] });
    const removeRow = (id: string) =>
      onChange({ ...config, rows: config.rows.filter(r => r.id !== id) });

    const updateCol = (id: string, text: string) =>
      onChange({ ...config, columns: config.columns.map(c => c.id === id ? { ...c, text } : c) });
    const addCol = () =>
      onChange({ ...config, columns: [...config.columns, { id: crypto.randomUUID(), text: '' }] });
    const removeCol = (id: string) =>
      onChange({ ...config, columns: config.columns.filter(c => c.id !== id) });

    return React.createElement('div', { className: 'grid-builder' },
      React.createElement('div', { className: 'grid-rows' },
        React.createElement('strong', null, 'Rows'),
        ...config.rows.map(r =>
          React.createElement('div', { key: r.id, className: 'choice-row' },
            React.createElement('input', {
              value: r.text,
              placeholder: 'Row label',
              onChange: (e: React.ChangeEvent<HTMLInputElement>) => updateRow(r.id, e.target.value),
            }),
            React.createElement('button', {
              className: 'remove-btn',
              onClick: () => removeRow(r.id),
              disabled: config.rows.length === 1,
            }, '×'),
          )
        ),
        React.createElement('button', { className: 'add-btn', onClick: addRow }, '+ Add Row'),
      ),
      React.createElement('div', { className: 'grid-cols' },
        React.createElement('strong', null, 'Columns'),
        ...config.columns.map(c =>
          React.createElement('div', { key: c.id, className: 'choice-row' },
            React.createElement('input', {
              value: c.text,
              placeholder: 'Column label',
              onChange: (e: React.ChangeEvent<HTMLInputElement>) => updateCol(c.id, e.target.value),
            }),
            React.createElement('button', {
              className: 'remove-btn',
              onClick: () => removeCol(c.id),
              disabled: config.columns.length === 1,
            }, '×'),
          )
        ),
        React.createElement('button', { className: 'add-btn', onClick: addCol }, '+ Add Column'),
      ),
    );
  },

  PreviewView: ({ config, value, onChange }) => {
    const current = value ?? {};
    return React.createElement('div', { className: 'grid-preview' },
      React.createElement('table', { style: { tableLayout: 'fixed', width: '100%', borderCollapse: 'collapse' } },
        React.createElement('thead', null,
          React.createElement('tr', null,
            React.createElement('th', { style: { width: '30%' } }),
            ...config.columns.map(c =>
              React.createElement('th', {
                key: c.id,
                style: { wordWrap: 'break-word', padding: '4px', textAlign: 'center', fontWeight: 'normal' },
              }, c.text || '(empty)')
            )
          )
        ),
        React.createElement('tbody', null,
          ...config.rows.map(r =>
            React.createElement('tr', { key: r.id },
              React.createElement('td', { style: { padding: '4px' } }, r.text || '(empty)'),
              ...config.columns.map(c =>
                React.createElement('td', { key: c.id, style: { textAlign: 'center', padding: '4px' } },
                  React.createElement('input', {
                    type: 'radio',
                    name: `grid-${r.id}`,
                    checked: current[r.id] === c.id,
                    onChange: () => onChange({ ...current, [r.id]: c.id }),
                  })
                )
              )
            )
          )
        )
      )
    );
  },

  validate: (config, response) => {
    if (!response) return 'Please complete the grid.';
    const unanswered = config.rows.filter(r => !response[r.id]);
    return unanswered.length === 0 ? null : `Please answer all rows.`;
  },
  serialize: (config) => config,
  deserialize: (json) => json as Config,
};

register(Grid);
export {};
