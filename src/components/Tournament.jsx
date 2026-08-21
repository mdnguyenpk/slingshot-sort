import { useMemo, useState } from "react";
import { useTournament } from "../hooks/useTournament.js";
import { useQrCode } from "../hooks/useQrCode.js";
import {
  gamePointsByPlayer,
  formatPoints,
  isKnockoutTournament,
  tournamentUrl,
} from "../api/matchplay.js";

function currentRound(rounds) {
  if (rounds.length === 0) return null;
  const started = rounds.find((r) => r.status === "started");
  if (started) return started;
  // Nothing in progress - fall back to the most recently completed round
  // (covers "tournament just finished" and "between rounds" states).
  return [...rounds].sort((a, b) => b.index - a.index)[0];
}

function TournamentTile({ round, game, playersById, arenasById, standingsByPlayer, knockout, strikeLimit }) {
  const machine = arenasById.get(game.arenaId)?.name ?? "TBD";
  const approved = game.status === "completed" && Array.isArray(game.resultPositions);
  const pointsByPlayer = approved && !knockout ? gamePointsByPlayer(game) : null;

  return (
    <div className={`tourney-tile${approved ? " tourney-tile--approved" : ""}`}>
      <div className="tourney-tile__header">
        <span className="tourney-tile__machine">{machine}</span>
        <span className="tourney-tile__round">{round.name}</span>
      </div>
      <ul className="tourney-tile__seats">
        {game.playerIds.map((playerId, i) => {
          const player = playersById.get(playerId);
          const points = pointsByPlayer?.get(playerId);
          const strikes = knockout ? standingsByPlayer.get(playerId)?.strikeCount : null;
          return (
            <li key={playerId ?? i} className="tourney-tile__seat">
              <span className="tourney-tile__seat-label">P{i + 1}</span>
              <span className="tourney-tile__seat-name">{player?.name ?? "TBD"}</span>
              {approved && knockout && strikes != null && (
                <span className="tourney-tile__seat-points tourney-tile__seat-points--strikes">
                  {strikes}{strikeLimit ? `/${strikeLimit}` : ""}
                </span>
              )}
              {points != null && (
                <span className="tourney-tile__seat-points">{formatPoints(points)}</span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Standings({ standings, playersById, knockout, strikeLimit }) {
  if (standings.length === 0) {
    return <p className="tourney__hint">No standings yet.</p>;
  }

  return (
    <ol className="tourney__standings-list">
      {[...standings]
        .sort((a, b) => a.position - b.position)
        .map((entry) => {
          const eliminated = knockout && strikeLimit && entry.strikeCount >= strikeLimit;
          return (
            <li
              key={entry.playerId}
              className={`tourney__standing${eliminated ? " tourney__standing--eliminated" : ""}`}
            >
              <span className="tourney__standing-position">{entry.position}</span>
              <span className="tourney__standing-name">
                {playersById.get(entry.playerId)?.name ?? "Unknown"}
              </span>
              <span
                className={`tourney__standing-points${knockout ? " tourney__standing-points--strikes" : ""}`}
              >
                {knockout ? `${entry.strikeCount}${strikeLimit ? `/${strikeLimit}` : ""}` : formatPoints(entry.points)}
              </span>
            </li>
          );
        })}
    </ol>
  );
}

export default function Tournament({ showQr = true, tournamentId, onTournamentIdChange }) {
  const [inputValue, setInputValue] = useState(tournamentId);
  const { tournament, rounds, games, standings, loading, error } = useTournament(tournamentId || null);
  const qrCode = useQrCode(tournamentId ? tournamentUrl(tournamentId) : null);

  const playersById = useMemo(() => {
    const map = new Map();
    (tournament?.players ?? []).forEach((p) => map.set(p.playerId, p));
    return map;
  }, [tournament]);

  const arenasById = useMemo(() => {
    const map = new Map();
    (tournament?.arenas ?? []).forEach((a) => map.set(a.arenaId, a));
    return map;
  }, [tournament]);

  const standingsByPlayer = useMemo(() => {
    const map = new Map();
    standings.forEach((s) => map.set(s.playerId, s));
    return map;
  }, [standings]);

  const activePlayers = useMemo(
    () =>
      (tournament?.players ?? [])
        .filter((p) => p.tournamentPlayer?.status === "active")
        .sort((a, b) => a.name.localeCompare(b.name)),
    [tournament]
  );

  const round = useMemo(() => currentRound(rounds), [rounds]);
  const roundGames = useMemo(
    () => (round ? games.filter((g) => g.roundId === round.roundId) : []),
    [games, round]
  );

  const knockout = tournament ? isKnockoutTournament(tournament) : false;
  const strikeLimit = tournament?.knockoutStrikeCount;

  function handleSubmit(e) {
    e.preventDefault();
    onTournamentIdChange(inputValue.trim());
  }

  return (
    <div className="tourney">
      <form className="tourney__id-form" onSubmit={handleSubmit}>
        <label htmlFor="tournament-id">Tournament ID</label>
        <input
          id="tournament-id"
          type="text"
          inputMode="numeric"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="e.g. 267100"
        />
        <button type="submit">Load</button>
      </form>

      {!tournamentId && <p className="tourney__hint">Enter a Match Play tournament ID to get started.</p>}

      {tournamentId && loading && !tournament && (
        <p className="tourney__hint">Loading tournament…</p>
      )}

      {tournamentId && error && (
        <p className="tourney__hint tourney__hint--error">Could not load tournament: {error.message}</p>
      )}

      {tournament && (
        <div className="tourney__layout">
          <div className="tourney__main">
            {tournament.status === "planned" && (
              <>
                <div className="tourney__banner">Currently taking signups. Announcements at 1pm.</div>
                <ul className="tourney__players">
                  {activePlayers.map((p) => (
                    <li key={p.playerId} className="tourney__player">
                      {p.name}
                    </li>
                  ))}
                </ul>
              </>
            )}

            {tournament.status !== "planned" &&
              (round ? (
                <div className="tourney__grid">
                  {roundGames.map((game) => (
                    <TournamentTile
                      key={game.gameId}
                      round={round}
                      game={game}
                      playersById={playersById}
                      arenasById={arenasById}
                      standingsByPlayer={standingsByPlayer}
                      knockout={knockout}
                      strikeLimit={strikeLimit}
                    />
                  ))}
                </div>
              ) : (
                <p className="tourney__hint">No rounds have started yet.</p>
              ))}
          </div>

          <aside className="tourney__standings">
            <h2 className="tourney__standings-title">Standings</h2>
            <Standings
              standings={standings}
              playersById={playersById}
              knockout={knockout}
              strikeLimit={strikeLimit}
            />
          </aside>
        </div>
      )}

      {showQr && qrCode && (
        <div className="tourney__qr">
          <img src={qrCode} alt={`QR code for tournament ${tournamentId}`} />
          <span className="tourney__qr-label">Scan for standings</span>
        </div>
      )}
    </div>
  );
}
