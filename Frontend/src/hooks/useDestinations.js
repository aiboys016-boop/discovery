import { useState, useEffect, useCallback } from 'react';
import { getDestinationCatalogSnapshot, getDestinations } from '../api/destinationApi';

export const useDestinations = () => {
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [snapshot, setSnapshot] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const refetch = useCallback(() => setAttempt(value => value + 1), []);
  useEffect(() => {
    let active = true, liveSucceeded = false, liveFailed = false, snapshotFinished = false, hasSnapshot = false;
    setLoading(true); setError(null); setSnapshot(null);
    getDestinationCatalogSnapshot().then(saved => {
      if (!active) return;
      snapshotFinished = true;
      if (saved && !liveSucceeded) {
        hasSnapshot = true; setDestinations(saved.data); setLoading(false);
        setSnapshot({ capturedAt: saved.capturedAt, failed: liveFailed });
      } else if (!saved && liveFailed) {
        setDestinations([]); setLoading(false); setError('Destination service is unavailable. Please try again.');
      }
    });
    getDestinations().then(res => {
      if (!active) return;
      if (!res?.success || !Array.isArray(res.data)) throw new Error('Invalid catalog response');
      liveSucceeded = true; setDestinations(res.data); setLoading(false); setSnapshot(null); setError(null);
    }).catch(err => {
      if (!active) return;
      if ([403, 404, 410].includes(err?.response?.status)) {
        liveSucceeded = true; setDestinations([]); setSnapshot(null); setLoading(false); setError('Destination catalog is unavailable.'); return;
      }
      liveFailed = true;
      if (hasSnapshot) setSnapshot(current => current ? { ...current, failed:true } : current);
      else if (snapshotFinished) { setDestinations([]); setLoading(false); setError('Destination service is unavailable. Please try again.'); }
    });
    return () => { active = false; };
  }, [attempt]);
  return { destinations, loading, error, snapshot, refetch };
};
