import { useState, useCallback, useRef } from 'react';
import { supabase, supabaseConfigured } from './supabase';
import type { Question, Rule, SurveyDefinition } from './types';

const initialSurvey: SurveyDefinition = { questions: [], logic: [] };

export function useSurveyStore() {
  const [survey, setSurvey] = useState<SurveyDefinition>(initialSurvey);
  const surveyIdRef = useRef<string | null>(null);

  const addQuestion = useCallback((question: Question) => {
    setSurvey(prev => ({
      ...prev,
      questions: [...prev.questions, question],
    }));
  }, []);

  const updateQuestion = useCallback((id: string, patch: Partial<Question>) => {
    setSurvey(prev => ({
      ...prev,
      questions: prev.questions.map(q => q.id === id ? { ...q, ...patch } : q),
    }));
  }, []);

  const removeQuestion = useCallback((id: string) => {
    setSurvey(prev => ({
      ...prev,
      questions: prev.questions.filter(q => q.id !== id),
      logic: prev.logic.filter(r => r.if.question !== id && r.then.goto !== id),
    }));
  }, []);

  const reorderQuestions = useCallback((from: number, to: number) => {
    setSurvey(prev => {
      const qs = [...prev.questions];
      const [moved] = qs.splice(from, 1);
      qs.splice(to, 0, moved);
      return { ...prev, questions: qs };
    });
  }, []);

  const addLogicRule = useCallback((rule: Rule) => {
    setSurvey(prev => ({
      ...prev,
      logic: [
        ...prev.logic.filter(
          r => !(r.if.question === rule.if.question && r.if.equals === rule.if.equals)
        ),
        rule,
      ],
    }));
  }, []);

  const updateSurveyName = useCallback((name: string) => {
    setSurvey(prev => ({ ...prev, name }));
  }, []);

  const removeLogicRule = useCallback((questionId: string, choiceId: string) => {
    setSurvey(prev => ({
      ...prev,
      logic: prev.logic.filter(
        r => !(r.if.question === questionId && r.if.equals === choiceId)
      ),
    }));
  }, []);

  const saveSurvey = useCallback(async () => {
    if (!supabaseConfigured || !supabase) {
      console.warn('[SurveyBuilder] Supabase not configured — fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local');
      return;
    }
    const id = surveyIdRef.current ?? crypto.randomUUID();
    surveyIdRef.current = id;

    // JSON format: version + name + questions (with type/prompt/choices/rows/columns) + logic rules
    const definition = { version: 1, ...survey };

    const { error } = await supabase
      .from('surveys')
      .upsert({ id, definition, updated_at: new Date().toISOString() });

    if (error) {
      console.error('[SurveyBuilder] Publish failed:', error.message, error);
      throw error;
    }
    console.log('[SurveyBuilder] Published successfully. Survey ID:', id, '| Definition:', definition);
  }, [survey]);

  const loadLatestSurvey = useCallback(async () => {
    if (!supabaseConfigured || !supabase) return;
    const { data, error } = await supabase
      .from('surveys')
      .select('id, definition')
      .order('updated_at', { ascending: false })
      .limit(1)
      .single();
    if (error) {
      if (error.code !== 'PGRST116') { // PGRST116 = no rows found
        console.error('[SurveyBuilder] Failed to load latest survey:', error.message);
      }
      return;
    }
    if (data) {
      surveyIdRef.current = data.id as string;
      setSurvey(data.definition as SurveyDefinition);
      console.log('[SurveyBuilder] Loaded survey:', data.id);
    }
  }, []);

  const loadSurvey = useCallback(async (id: string) => {
    if (!supabaseConfigured || !supabase) return;
    const { data, error } = await supabase.from('surveys').select('definition').eq('id', id).single();
    if (!error && data) {
      surveyIdRef.current = id;
      setSurvey(data.definition as SurveyDefinition);
    }
  }, []);

  return {
    survey,
    addQuestion,
    updateQuestion,
    removeQuestion,
    reorderQuestions,
    addLogicRule,
    removeLogicRule,
    updateSurveyName,
    saveSurvey,
    loadLatestSurvey,
    loadSurvey,
  };
}

export type SurveyStore = ReturnType<typeof useSurveyStore>;
