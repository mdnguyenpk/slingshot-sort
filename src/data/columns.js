export const COLUMNS = {
  fast:     { id: "fast",     label: "Fast",         tag: "A",  accent: "amber"  },
  slow:     { id: "slow",     label: "Slow",         tag: "B",  accent: "blue"   },
  pool:     { id: "pool",     label: "All machines", tag: null, accent: "chrome" },
  disabled: { id: "disabled", label: "Disabled",     tag: null, accent: "red"    },
  removed:  { id: "removed",  label: "Removed",      tag: null, accent: "gray"   },
};

// Left-to-right render order for the board.
export const COLUMN_ORDER = ["fast", "slow", "pool", "disabled", "removed"];
