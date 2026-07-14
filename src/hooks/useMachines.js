import { useEffect, useState } from 'react';
import { fetchLocationMachines } from '../api/pinballMap.js';
import { LOCATION } from '../data/machines.js';

const MACHINES_CACHE_KEY = 'slingshot-machines-cache-v1';

function loadCachedMachines() {
  try {
    return JSON.parse(localStorage.getItem(MACHINES_CACHE_KEY)) ?? [];
  } catch {
    return [];
  }
}

export function useMachines() {
  const [machines, setMachines] = useState([]);
  // Seed allMachines from cache immediately so removed machines render on first paint
  const [allMachines, setAllMachines] = useState(loadCachedMachines);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchLocationMachines(LOCATION.pinballMapLocationId)
      .then((fetched) => {
        setMachines(fetched);
        // Merge: live data overwrites cached entries, but cached-only entries are kept
        // so removed machines still have their display data.
        const cached = loadCachedMachines();
        const mergedMap = new Map(cached.map((m) => [m.id, m]));
        fetched.forEach((m) => mergedMap.set(m.id, m));
        const merged = [...mergedMap.values()];
        setAllMachines(merged);
        localStorage.setItem(MACHINES_CACHE_KEY, JSON.stringify(merged));
      })
      .catch(setError)
      .finally(() => setLoading(false));
  }, []);

  return { machines, allMachines, loading, error };
}
