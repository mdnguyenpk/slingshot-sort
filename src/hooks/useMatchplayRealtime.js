import { useEffect, useRef, useState } from "react";

// Documented at https://docs.matchplay.events/real-time-api.md — public,
// browser-safe Pusher channel. No auth needed to subscribe.
const WS_URL =
  "wss://ws.app.matchplay.events/app/tnrxzkahdeullnwje83e?protocol=7&client=js&version=8.5.0&flash=false";
const PING_INTERVAL_MS = 30000;
const RECONNECT_DELAY_MS = 3000;

const TRACKED_EVENTS = new Set([
  "TournamentUpdated",
  "RoundCreatedOrUpdated",
  "RoundsDeleted",
  "GameCreatedOrUpdated",
  "GamesDeleted",
  "PlayersAdded",
  "PlayersChanged",
  "ArenasAdded",
  "ArenasChanged",
]);

// Subscribes to live tournament updates over Match Play's websocket instead
// of polling the REST API. Calls onEvent(eventName, payload) for each
// tracked event, and bumps `connectedAt` on every (re)connect so callers can
// trigger a one-off REST reconciliation fetch to cover anything missed while
// disconnected.
export function useMatchplayRealtime(tournamentId, onEvent) {
  const [connectedAt, setConnectedAt] = useState(0);
  const onEventRef = useRef(onEvent);
  onEventRef.current = onEvent;

  useEffect(() => {
    if (!tournamentId) return;

    let socket;
    let pingTimer;
    let reconnectTimer;
    let cancelled = false;

    function connect() {
      socket = new WebSocket(WS_URL);

      socket.onopen = () => {
        socket.send(
          JSON.stringify({
            event: "pusher:subscribe",
            data: { auth: "", channel: `tournaments.${tournamentId}` },
          })
        );
        pingTimer = setInterval(() => {
          if (socket.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify({ event: "pusher:ping", data: {} }));
          }
        }, PING_INTERVAL_MS);
        setConnectedAt(Date.now());
      };

      socket.onmessage = (message) => {
        let frame;
        try {
          frame = JSON.parse(message.data);
        } catch {
          return;
        }
        if (!TRACKED_EVENTS.has(frame.event)) return;
        try {
          const payload = typeof frame.data === "string" ? JSON.parse(frame.data) : frame.data;
          onEventRef.current?.(frame.event, payload);
        } catch {
          // malformed payload, ignore
        }
      };

      socket.onclose = () => {
        clearInterval(pingTimer);
        if (!cancelled) reconnectTimer = setTimeout(connect, RECONNECT_DELAY_MS);
      };

      socket.onerror = () => socket.close();
    }

    connect();

    return () => {
      cancelled = true;
      clearInterval(pingTimer);
      clearTimeout(reconnectTimer);
      socket?.close();
    };
  }, [tournamentId]);

  return { connectedAt };
}
