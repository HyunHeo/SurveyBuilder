import type { SurveyDefinition } from './types';

export function downloadSurveyJson(definition: SurveyDefinition) {
  const blob = new Blob([JSON.stringify(definition, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'survey.json';
  a.click();
  URL.revokeObjectURL(url);
}
