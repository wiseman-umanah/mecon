import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { secureStore } from '../storage';

type User = {
  name: string;
  phone: string;
  email: string;
  isMechanic: boolean;
};

type AuthState = {
  user: User | null;
  hydrating: boolean;
};

type AuthAction =
  | { type: 'LOGIN'; payload: User }
  | { type: 'LOGOUT' }
  | { type: 'BECOME_MECHANIC' }
  | { type: 'UPDATE_USER'; payload: Partial<User> }
  | { type: 'HYDRATED' };

const initial: AuthState = { user: null, hydrating: true };

function reducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'LOGIN':         return { user: action.payload, hydrating: false };
    case 'LOGOUT':        return { user: null, hydrating: false };
    case 'BECOME_MECHANIC':
      return state.user ? { ...state, user: { ...state.user, isMechanic: true } } : state;
    case 'UPDATE_USER':
      return state.user ? { ...state, user: { ...state.user, ...action.payload } } : state;
    case 'HYDRATED':      return { ...state, hydrating: false };
    default:              return state;
  }
}

type AuthCtx = {
  state: AuthState;
  login: (user: User) => void;
  logout: () => void;
  becomeMechanic: () => void;
  updateUser: (fields: Partial<User>) => void;
};

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initial);

  // Hydrate from SecureStore on first mount
  useEffect(() => {
    secureStore.get<User>('user').then(saved => {
      if (saved) dispatch({ type: 'LOGIN', payload: saved });
      else dispatch({ type: 'HYDRATED' });
    });
  }, []);

  const login = (u: User) => {
    secureStore.set('user', u);
    dispatch({ type: 'LOGIN', payload: u });
  };

  const logout = () => {
    secureStore.remove('user');
    dispatch({ type: 'LOGOUT' });
  };

  const becomeMechanic = () => {
    dispatch({ type: 'BECOME_MECHANIC' });
    // persist the toggled isMechanic value
    if (state.user) secureStore.set('user', { ...state.user, isMechanic: !state.user.isMechanic });
  };

  const updateUser = (fields: Partial<User>) => {
    dispatch({ type: 'UPDATE_USER', payload: fields });
    if (state.user) secureStore.set('user', { ...state.user, ...fields });
  };

  return (
    <Ctx.Provider value={{ state, login, logout, becomeMechanic, updateUser }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
}
