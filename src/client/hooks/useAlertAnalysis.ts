/**
 * State-machine hook driving POST /api/alert-analysis and focus management on result arrival.
 * @see ACCESSIBILITY.md
 */
import { useCallback, useState } from 'react';
import type {
  AlertAnalysisRequest,
  AlertAnalysisResponse,
} from '../../shared/schemas/alert-analysis.js';
import { submitAlertAnalysis } from '../lib/api.js';

export type AlertAnalysisState =
  | { readonly status: 'idle' }
  | { readonly status: 'loading' }
  | { readonly status: 'done'; readonly result: AlertAnalysisResponse }
  | { readonly status: 'error'; readonly message: string };

/** Submit bulletin text + user context and manage analysis lifecycle state. */
export function useAlertAnalysis(): {
  state: AlertAnalysisState;
  analyse: (request: AlertAnalysisRequest) => Promise<void>;
  reset: () => void;
} {
  const [state, setState] = useState<AlertAnalysisState>({ status: 'idle' });

  const analyse = useCallback(async (request: AlertAnalysisRequest) => {
    setState({ status: 'loading' });
    try {
      const result = await submitAlertAnalysis(request);
      setState({ status: 'done', result });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Analysis failed. Please check your input.';
      setState({ status: 'error', message });
    }
  }, []);

  const reset = useCallback(() => {
    setState({ status: 'idle' });
  }, []);

  return { state, analyse, reset };
}
