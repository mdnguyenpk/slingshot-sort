const PROXY_BASE = '/api/matchplay';

async function getJson(path, params = {}) {
  const search = new URLSearchParams(params).toString();
  const res = await fetch(`${PROXY_BASE}/${path}${search ? `?${search}` : ''}`);
  if (!res.ok) throw new Error(`Match Play API error: ${res.status}`);
  const body = await res.json();
  return body.data;
}

export async function fetchTournament(tournamentId) {
  return getJson(`tournaments/${tournamentId}`, { includePlayers: 1, includeArenas: 1 });
}

export async function fetchRounds(tournamentId) {
  return getJson(`tournaments/${tournamentId}/rounds`);
}

export async function fetchGames(tournamentId) {
  return getJson(`tournaments/${tournamentId}/games`);
}

// Unlike the other endpoints, standings responds with a bare array instead
// of { data: [...] }.
export async function fetchStandings(tournamentId) {
  const res = await fetch(`${PROXY_BASE}/tournaments/${tournamentId}/standings`);
  if (!res.ok) throw new Error(`Match Play API error: ${res.status}`);
  return res.json();
}

// resultPoints is parallel to playerIds (seat order), NOT resultPositions
// (which lists player IDs by finish place, 1st -> last). Zipping it against
// resultPositions instead attributes points to the wrong players whenever
// finish order differs from seat order.
export function gamePointsByPlayer(game) {
  const map = new Map();
  if (!game.playerIds || !game.resultPoints) return map;
  game.playerIds.forEach((playerId, i) => {
    map.set(playerId, game.resultPoints[i]);
  });
  return map;
}

export function formatPoints(points) {
  return Math.round(Number(points));
}

// Knockout tournaments (tournament.type === "knockout") play 1v1 games
// where the loser takes a strike instead of the group-play points scale;
// players are out once strikeCount reaches knockoutStrikeCount.
export function isKnockoutTournament(tournament) {
  return Boolean(tournament?.knockoutStrikeCount);
}

export function tournamentUrl(tournamentId) {
  return `https://app.matchplay.events/tournaments/${tournamentId}`;
}
