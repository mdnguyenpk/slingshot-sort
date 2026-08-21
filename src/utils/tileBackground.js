const FALLBACK_GRADIENTS = [
  "linear-gradient(135deg, var(--orange-dim), var(--cabinet-800))",
  "linear-gradient(135deg, var(--teal-dim), var(--cabinet-800))",
  "linear-gradient(135deg, var(--green-dim), var(--cabinet-800))",
  "linear-gradient(135deg, var(--red-dim), var(--cabinet-800))",
];

// Deterministic pick so a given machine always gets the same fallback color.
export function fallbackGradient(seed) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return FALLBACK_GRADIENTS[Math.abs(hash) % FALLBACK_GRADIENTS.length];
}
