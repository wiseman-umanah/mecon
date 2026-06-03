import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { store } from '../storage';

export type Job = {
  id: string;
  mech: string;
  vehicle: string | null;
  issue: string;
  status: 0 | 1 | 2 | 3 | 4 | 5;
  eta: number;
};

type JobState = { activeJob: Job | null };
type JobAction =
  | { type: 'SET'; payload: Job }
  | { type: 'STATUS'; payload: Job['status'] }
  | { type: 'ETA'; payload: number }
  | { type: 'CLEAR' };

function reducer(state: JobState, action: JobAction): JobState {
  switch (action.type) {
    case 'SET':    return { activeJob: action.payload };
    case 'STATUS': return { activeJob: state.activeJob ? { ...state.activeJob, status: action.payload } : null };
    case 'ETA':    return { activeJob: state.activeJob ? { ...state.activeJob, eta: action.payload } : null };
    case 'CLEAR':  return { activeJob: null };
    default:       return state;
  }
}

type JobCtx = {
  state: JobState;
  setJob: (j: Job) => void;
  setStatus: (s: Job['status']) => void;
  setEta: (e: number) => void;
  clearJob: () => void;
};

const Ctx = createContext<JobCtx | null>(null);

export function JobProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { activeJob: null });

  // Restore active job on mount (e.g. app killed mid-job)
  useEffect(() => {
    store.get<Job>('activeJob').then(saved => {
      if (saved) dispatch({ type: 'SET', payload: saved });
    });
  }, []);

  const setJob = (j: Job) => {
    store.set('activeJob', j);
    dispatch({ type: 'SET', payload: j });
  };

  const setStatus = (s: Job['status']) => {
    dispatch({ type: 'STATUS', payload: s });
    if (state.activeJob) store.set('activeJob', { ...state.activeJob, status: s });
  };

  const setEta = (e: number) => {
    dispatch({ type: 'ETA', payload: e });
    if (state.activeJob) store.set('activeJob', { ...state.activeJob, eta: e });
  };

  const clearJob = () => {
    store.remove('activeJob');
    dispatch({ type: 'CLEAR' });
  };

  return (
    <Ctx.Provider value={{ state, setJob, setStatus, setEta, clearJob }}>
      {children}
    </Ctx.Provider>
  );
}

export function useJob() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useJob must be inside JobProvider');
  return ctx;
}
