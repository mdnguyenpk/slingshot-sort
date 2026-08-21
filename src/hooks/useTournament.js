import { useCallback, useEffect, useRef, useState } from "react";
import { fetchTournament, fetchRounds, fetchGames, fetchStandings } from "../api/matchplay.js";
import { useMatchplayRealtime } from "./useMatchplayRealtime.js";

const POLL_INTERVAL_MS = 60000;
const REALTIME_DEBOUNCE_MS = 800;

export function useTournament(tournamentId) {
  const [state, setState] = useState({
    tournament: null,
    rounds: [],
    games: [],
    standings: [],
    loading: false,
    error: null,
  });

  const load = useCallback(async () => {
    if (!tournamentId) return;
    try {
      const [tournament, rounds, games, standings] = await Promise.all([
        fetchTournament(tournamentId),
        fetchRounds(tournamentId),
        fetchGames(tournamentId),
        fetchStandings(tournamentId),
      ]);
      setState({ tournament, rounds, games, standings, loading: false, error: null });
    } catch (error) {
      setState((prev) => ({ ...prev, loading: false, error }));
    }
  }, [tournamentId]);

  useEffect(() => {
    if (!tournamentId) return;
    setState((prev) => ({ ...prev, loading: true, error: null }));
    load();
  }, [tournamentId, load]);

  // Fallback poll in case the websocket can't connect (e.g. a locked-down
  // network). The proxy edge-caches for ~15s, so this doesn't add real load.
  useEffect(() => {
    if (!tournamentId) return;
    const interval = setInterval(load, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [tournamentId, load]);

  // Live updates: treat any tracked websocket event as a "something
  // changed, refetch" signal rather than merging partial payloads - Match
  // Play's own docs note the event schema is still in flux. A short
  // debounce collapses bursts (a whole round completing at once) into one
  // refetch, and every viewer's refetch still shares the same edge cache.
  const debounceRef = useRef(null);
  const handleRealtimeEvent = useCallback(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(load, REALTIME_DEBOUNCE_MS);
  }, [load]);

  const { connectedAt } = useMatchplayRealtime(tournamentId, handleRealtimeEvent);

  const firstConnect = useRef(true);
  useEffect(() => {
    if (!connectedAt) return;
    if (firstConnect.current) {
      firstConnect.current = false;
      return;
    }
    load(); // reconcile anything missed while disconnected
  }, [connectedAt, load]);

  useEffect(() => () => clearTimeout(debounceRef.current), []);

  return { ...state, reload: load };
}
