import React, { createContext, useContext, useState, useEffect } from 'react';
import { store } from '../storage';
import type { MechRequest, Quote } from '../constants/mechanic-data';

type MechJobCtx = {
  activeRequest: MechRequest | null;
  setActiveRequest: (r: MechRequest | null) => void;
  isOnline: boolean;
  setIsOnline: (v: boolean) => void;
  quote: Quote | null;
  setQuote: (q: Quote | null) => void;
};

const Ctx = createContext<MechJobCtx | null>(null);

export function MechJobProvider({ children }: { children: React.ReactNode }) {
  const [activeRequest, setActiveRequestState] = useState<MechRequest | null>(null);
  const [isOnline, setIsOnlineState] = useState(false);
  const [quote, setQuoteState] = useState<Quote | null>(null);

  useEffect(() => {
    store.get<boolean>('mechOnline').then(v => {
      if (v != null) setIsOnlineState(v);
    });
    store.get<MechRequest>('mechActiveRequest').then(r => {
      if (r) setActiveRequestState(r);
    });
  }, []);

  const setActiveRequest = (r: MechRequest | null) => {
    setActiveRequestState(r);
    if (r) store.set('mechActiveRequest', r);
    else store.remove('mechActiveRequest');
  };

  const setIsOnline = (v: boolean) => {
    setIsOnlineState(v);
    store.set('mechOnline', v);
  };

  const setQuote = (q: Quote | null) => setQuoteState(q);

  return (
    <Ctx.Provider value={{ activeRequest, setActiveRequest, isOnline, setIsOnline, quote, setQuote }}>
      {children}
    </Ctx.Provider>
  );
}

export function useMechJob() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useMechJob must be inside MechJobProvider');
  return ctx;
}
