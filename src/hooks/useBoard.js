import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const SORTED_COLUMNS = new Set(["fast", "slow", "pool", "disabled", "removed"]);
const STORAGE_KEY = "slingshot-sort-v1";
const MACHINES_CACHE_KEY = "slingshot-machines-cache-v1";

function buildInitialState(machines) {
  return {
    fast: [],
    slow: [],
    pool: machines.map((m) => m.id),
    disabled: [],
    removed: [],
  };
}

function loadSavedState(liveMachines) {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved) return buildInitialState(liveMachines);

    const liveIds = new Set(liveMachines.map((m) => m.id));
    const keep = (ids) => (ids ?? []).filter((id) => liveIds.has(id));
    const gone = (ids) => (ids ?? []).filter((id) => !liveIds.has(id));

    const fast     = keep(saved.fast);
    const slow     = keep(saved.slow);
    const disabled = keep(saved.disabled);
    const savedPool = keep(saved.pool);

    // Machines that were in active columns but are gone from the API → Removed
    const newlyRemoved = [
      ...gone(saved.fast),
      ...gone(saved.slow),
      ...gone(saved.disabled),
      ...gone(saved.pool),
    ];
    const removed = [...new Set([...(saved.removed ?? []), ...newlyRemoved])];

    // Machines new to the location (never seen in any saved column)
    const everSeen = new Set([
      ...(saved.fast ?? []),
      ...(saved.slow ?? []),
      ...(saved.disabled ?? []),
      ...(saved.pool ?? []),
      ...(saved.removed ?? []),
    ]);
    const newMachines = liveMachines.map((m) => m.id).filter((id) => !everSeen.has(id));

    return { fast, slow, disabled, pool: [...savedPool, ...newMachines], removed };
  } catch {
    return buildInitialState(liveMachines);
  }
}

export function useBoard(machines, allMachines) {
  const [columns, setColumns] = useState(() => buildInitialState([]));
  const [draggingId, setDraggingId] = useState(null);
  const [dragOverColumn, setDragOverColumn] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const machinesLoaded = useRef(false);

  useEffect(() => {
    if (machines.length > 0) {
      machinesLoaded.current = true;
      setColumns(loadSavedState(machines));
      setSelectedId(null);
    }
  }, [machines]);

  useEffect(() => {
    if (machinesLoaded.current) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(columns));
    }
  }, [columns]);

  // allMachines includes live + previously seen removed machines
  const machinesById = useMemo(() => {
    const map = new Map();
    allMachines.forEach((m) => map.set(m.id, m));
    return map;
  }, [allMachines]);

  const moveMachine = useCallback(
    (machineId, targetColumnId) => {
      setColumns((prev) => {
        const sourceColumnId = Object.keys(prev).find((key) =>
          prev[key].includes(machineId)
        );
        if (!sourceColumnId || sourceColumnId === targetColumnId) return prev;

        let newTargetList = [...prev[targetColumnId], machineId];
        if (SORTED_COLUMNS.has(targetColumnId)) {
          newTargetList.sort((a, b) =>
            (machinesById.get(a)?.name ?? "").localeCompare(
              machinesById.get(b)?.name ?? ""
            )
          );
        }

        return {
          ...prev,
          [sourceColumnId]: prev[sourceColumnId].filter((id) => id !== machineId),
          [targetColumnId]: newTargetList,
        };
      });
      setSelectedId(null);
    },
    [machinesById]
  );

  const selectMachine = useCallback((machineId) => {
    setSelectedId((prev) => (prev === machineId ? null : machineId));
  }, []);

  const clearSelection = useCallback(() => setSelectedId(null), []);

  const resetBoard = useCallback(() => {
    setColumns(loadSavedState(machines));
    setSelectedId(null);
  }, [machines]);

  const clearBoard = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(MACHINES_CACHE_KEY);
    window.location.reload();
  }, []);

  return {
    columns,
    machinesById,
    moveMachine,
    resetBoard,
    clearBoard,
    draggingId,
    setDraggingId,
    dragOverColumn,
    setDragOverColumn,
    selectedId,
    selectMachine,
    clearSelection,
  };
}
