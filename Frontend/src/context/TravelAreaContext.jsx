import { createContext, useContext, useState } from 'react';
const Context = createContext(null);
const KEY = 'discovery_trip_area_v1';
function initial() {
  try { const value = JSON.parse(localStorage.getItem(KEY)); return value && typeof value.name === 'string' && value.name ? value : null; } catch { return null; }
}
export function TravelAreaProvider({ children }) {
  const [area, changeArea] = useState(initial);
  const setArea = value => {
    const next = value?.name ? { name: String(value.name), slug: String(value.slug || ''), district: String(value.district || ''), location: value.location || null, isGps: value.isGps === true } : null;
    changeArea(next);
    try { if (next && !next.isGps) localStorage.setItem(KEY, JSON.stringify(next)); else if (!next) localStorage.removeItem(KEY); } catch { /* still works in memory */ }
  };
  return <Context.Provider value={{ area, setArea }}>{children}</Context.Provider>;
}
export const useTravelArea = () => useContext(Context);
