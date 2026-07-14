const BASE = 'https://pinballmap.com/api/v1';

// "Batman 66 (Premium)" → { name: "Batman 66", edition: "Premium" }
// "Alice's Adventures in Wonderland" → { name: "Alice's Adventures in Wonderland", edition: "" }
function parseName(fullName) {
  const match = fullName.match(/^(.+?)\s+\(([^)]+)\)$/);
  if (match) return { name: match[1].trim(), edition: match[2].trim() };
  return { name: fullName, edition: '' };
}

export async function fetchLocationMachines(locationId) {
  const res = await fetch(`${BASE}/locations/${locationId}/machine_details.json`);
  if (!res.ok) throw new Error(`Pinball Map API error: ${res.status}`);
  const { machines } = await res.json();
  return machines.map(({ id, name, year, manufacturer, opdb_id, ipdb_id }) => {
    const { name: machineName, edition } = parseName(name);
    return {
      id: String(id),
      name: machineName,
      edition,
      manufacturer,
      year,
      opdbId: opdb_id,
      ipdbId: ipdb_id,
    };
  });
}
