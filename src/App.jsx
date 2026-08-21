import { useEffect, useMemo, useState } from "react";
import Header from "./components/Header.jsx";
import Column from "./components/Column.jsx";
import Overview from "./components/Overview.jsx";
import Tournament from "./components/Tournament.jsx";
import { useBoard } from "./hooks/useBoard.js";
import { useMachines } from "./hooks/useMachines.js";
import { COLUMNS, COLUMN_ORDER } from "./data/columns.js";
import { LOCATION } from "./data/machines.js";

const VIEW_STORAGE_KEY = "slingshot-view-v1";
const VALID_VIEWS = new Set(["sort", "overview", "tournament"]);
const TOURNAMENT_ID_STORAGE_KEY = "slingshot-tournament-id-v1";

function loadInitialView() {
  const stored = localStorage.getItem(VIEW_STORAGE_KEY);
  return VALID_VIEWS.has(stored) ? stored : "sort";
}

export default function App() {
  const [view, setView] = useState(loadInitialView);

  useEffect(() => {
    localStorage.setItem(VIEW_STORAGE_KEY, view);
  }, [view]);
  const [showTags, setShowTags] = useState(false);
  const [showQr, setShowQr] = useState(true);
  const [tournamentId, setTournamentId] = useState(
    () => localStorage.getItem(TOURNAMENT_ID_STORAGE_KEY) ?? ""
  );

  useEffect(() => {
    if (tournamentId) localStorage.setItem(TOURNAMENT_ID_STORAGE_KEY, tournamentId);
  }, [tournamentId]);
  const { machines, allMachines, loading, error } = useMachines();
  const {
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
  } = useBoard(machines, allMachines);

  const tagsById = useMemo(() => {
    const map = new Map();
    columns.fast.forEach((id) => map.set(id, "fast"));
    columns.slow.forEach((id) => map.set(id, "slow"));
    return map;
  }, [columns.fast, columns.slow]);

  if (loading) {
    return (
      <div className="page page--tv">
        <Header
          onReset={resetBoard}
          onClear={clearBoard}
          view={view}
          onViewChange={setView}
          showTags={showTags}
          onToggleTags={() => setShowTags((prev) => !prev)}
          showQr={showQr}
          onToggleQr={() => setShowQr((prev) => !prev)}
        />
        <main className="board board--loading">
          <p className="board__status">Loading machines from Pinball Map…</p>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page page--tv">
        <Header
          onReset={resetBoard}
          onClear={clearBoard}
          view={view}
          onViewChange={setView}
          showTags={showTags}
          onToggleTags={() => setShowTags((prev) => !prev)}
          showQr={showQr}
          onToggleQr={() => setShowQr((prev) => !prev)}
        />
        <main className="board board--error">
          <p className="board__status">
            Could not load machines: {error.message}
          </p>
        </main>
      </div>
    );
  }

  return (
    <div className="page page--tv">
      <Header
        onReset={resetBoard}
        onClear={clearBoard}
        view={view}
        onViewChange={setView}
        showTags={showTags}
        onToggleTags={() => setShowTags((prev) => !prev)}
        showQr={showQr}
        onToggleQr={() => setShowQr((prev) => !prev)}
      />

      {view === "overview" && (
        <Overview
          machines={machines}
          disabledIds={new Set(columns.disabled)}
          tagsById={tagsById}
          showTags={showTags}
          tournamentId={tournamentId}
        />
      )}

      {view === "tournament" && (
        <Tournament
          showQr={showQr}
          tournamentId={tournamentId}
          onTournamentIdChange={setTournamentId}
        />
      )}

      {view === "sort" && (
        <main className="board">
          {COLUMN_ORDER.map((columnId) => (
            <Column
              key={columnId}
              config={COLUMNS[columnId]}
              machineIds={columns[columnId]}
              machinesById={machinesById}
              isDragOver={dragOverColumn === columnId}
              draggingId={draggingId}
              selectedId={selectedId}
              onDragStartCard={(id) => {
                clearSelection();
                setDraggingId(id);
              }}
              onDragEndCard={() => {
                setDraggingId(null);
                setDragOverColumn(null);
              }}
              onDragOverColumn={setDragOverColumn}
              onDragLeaveColumn={(id) =>
                setDragOverColumn((current) => (current === id ? null : current))
              }
              onDropColumn={(machineId, targetId) => {
                if (machineId) moveMachine(machineId, targetId);
                setDraggingId(null);
                setDragOverColumn(null);
              }}
              onSelect={selectMachine}
              onRemove={(id) => moveMachine(id, "removed")}
            />
          ))}
        </main>
      )}

      {view === "sort" && (
        <footer className="footer">
          Machine list compiled from{" "}
          <a href={LOCATION.pinballMapUrl} target="_blank" rel="noreferrer">
            Pinball Map
          </a>{" "}
          for {LOCATION.name}. Verify against the live map before it drives anything important.
        </footer>
      )}
    </div>
  );
}
