import React from 'react';
import { register } from './types';
import type { QuestionTypeContract } from './types';

type Config = Record<string, never>;
type Response = number;

const Numeric: QuestionTypeContract<Config, Response> = {
  type: 'numeric',
  label: 'Number',
  description: 'Collect a numeric answer.',
  examplePrompt: 'How many houseplants have you accidentally killed?',
  example: {},
  defaultConfig: () => ({}),

  BuilderView: () =>
    React.createElement('input', {
      type: 'number',
      placeholder: 'Accepts any number.',
      disabled: true,
      style: { color: '#aaa' },
    }),

  PreviewView: ({ value, onChange }) =>
    React.createElement('input', {
      type: 'number',
      value: value ?? '',
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => onChange(Number(e.target.value)),
    }),

  validate: (_config, response) => {
    if (response === null || response === undefined || isNaN(response as number)) return 'Please enter a number.';
    return null;
  },
  serialize: (config) => config,
  deserialize: () => ({}),
};

register(Numeric);
export {};
