import React, { createContext, useContext, useState, useEffect } from 'react';
import { store } from '../storage';
import { VEHICLES as SEED } from '../constants/data';
import type { Vehicle } from '../constants/data';

type VehiclesCtx = {
  vehicles: Vehicle[];
  addVehicle: (v: Vehicle) => void;
  saveVehicle: (v: Vehicle) => void;
  removeVehicle: (id: string) => void;
  setDefault: (id: string) => void;
};

const Ctx = createContext<VehiclesCtx | null>(null);

export function VehiclesProvider({ children }: { children: React.ReactNode }) {
  const [vehicles, setVehicles] = useState<Vehicle[]>(SEED);

  // Load persisted vehicles on mount; fall back to seed data
  useEffect(() => {
    store.get<Vehicle[]>('vehicles').then(saved => {
      if (saved && saved.length > 0) setVehicles(saved);
    });
  }, []);

  const persist = (next: Vehicle[]) => {
    setVehicles(next);
    store.set('vehicles', next);
  };

  const addVehicle = (v: Vehicle) => persist([...vehicles, v]);

  const saveVehicle = (updated: Vehicle) =>
    persist(vehicles.map((v: Vehicle) => (v.id === updated.id ? updated : v)));

  const removeVehicle = (id: string) =>
    persist(vehicles.filter((v: Vehicle) => v.id !== id));

  const setDefault = (id: string) =>
    persist(vehicles.map((v: Vehicle) => ({ ...v, isDefault: v.id === id })));

  return (
    <Ctx.Provider value={{ vehicles, addVehicle, saveVehicle, removeVehicle, setDefault }}>
      {children}
    </Ctx.Provider>
  );
}

export function useVehicles() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useVehicles must be inside VehiclesProvider');
  return ctx;
}
