import { useEffect } from 'react';
import { useSurveyStore } from './lib/store';
import { BuilderPane } from './builder/BuilderPane';
import './index.css';

export default function App() {
  const store = useSurveyStore();
  const { loadLatestSurvey } = store;

  useEffect(() => {
    void loadLatestSurvey();
  }, [loadLatestSurvey]);

  return (
    <div className="app-layout">
      <BuilderPane store={store} />
    </div>
  );
}
