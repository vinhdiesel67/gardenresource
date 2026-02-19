import { useState, useCallback } from 'react';
import type { AnalysisResult, AnalysisStatus } from '../types';

interface AnalysisState {
  status: AnalysisStatus;
  result: AnalysisResult | null;
  error: string | null;
  imageDataUrl: string | null;
  imageBase64: string | null;
  mimeType: string | null;
}

export function useGardenAnalysis() {
  const [state, setState] = useState<AnalysisState>({
    status: 'idle',
    result: null,
    error: null,
    imageDataUrl: null,
    imageBase64: null,
    mimeType: null,
  });

  const setImage = useCallback((dataUrl: string, base64: string, mimeType: string) => {
    setState((prev) => ({ ...prev, imageDataUrl: dataUrl, imageBase64: base64, mimeType }));
  }, []);

  const analyze = useCallback(
    async (additionalDetails?: string) => {
      if (!state.imageBase64 || !state.mimeType) return;

      setState((prev) => ({ ...prev, status: 'loading', error: null }));

      try {
        const response = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64: state.imageBase64,
            mimeType: state.mimeType,
            additionalDetails,
          }),
        });

        if (!response.ok) {
          throw new Error('Analysis request failed');
        }

        const result: AnalysisResult = await response.json();

        setState((prev) => ({
          ...prev,
          status: result.needsMoreInfo ? 'needsMoreInfo' : 'done',
          result,
          error: null,
        }));
      } catch (err) {
        setState((prev) => ({
          ...prev,
          status: 'error',
          error: err instanceof Error ? err.message : 'Something went wrong',
        }));
      }
    },
    [state.imageBase64, state.mimeType]
  );

  const answerFollowUp = useCallback(
    async (answers: string[]) => {
      if (!state.imageBase64 || !state.mimeType || !state.result) return;

      setState((prev) => ({ ...prev, status: 'loading', error: null }));

      try {
        const response = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64: state.imageBase64,
            mimeType: state.mimeType,
            followUpAnswers: answers,
            previousQuestions: state.result.questions,
          }),
        });

        if (!response.ok) {
          throw new Error('Follow-up request failed');
        }

        const result: AnalysisResult = await response.json();

        setState((prev) => ({
          ...prev,
          status: result.needsMoreInfo ? 'needsMoreInfo' : 'done',
          result,
          error: null,
        }));
      } catch (err) {
        setState((prev) => ({
          ...prev,
          status: 'error',
          error: err instanceof Error ? err.message : 'Something went wrong',
        }));
      }
    },
    [state.imageBase64, state.mimeType, state.result]
  );

  const reset = useCallback(() => {
    setState({
      status: 'idle',
      result: null,
      error: null,
      imageDataUrl: null,
      imageBase64: null,
      mimeType: null,
    });
  }, []);

  return { ...state, setImage, analyze, answerFollowUp, reset };
}
