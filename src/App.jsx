import Header from "./components/Header.jsx";
import Column from "./components/Column.jsx";
import { useBoard } from "./hooks/useBoard.js";
import { useMachines } from "./hooks/useMachines.js";
import { COLUMNS, COLUMN_ORDER } from "./data/columns.js";
import { LOCATION } from "./data/machines.js";

export default function App() {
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

  if (loading) {
    return (
      <div className="page">
        <Header onReset={resetBoard} onClear={clearBoard} machineCount={machines.length || null} />
        <main className="board board--loading">
          <p className="board__status">Loading machines from Pinball Map…</p>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <Header onReset={resetBoard} onClear={clearBoard} machineCount={machines.length || null} />
        <main className="board board--error">
          <p className="board__status">
            Could not load machines: {error.message}
          </p>
        </main>
      </div>
    );
  }

  return (
    <div className="page">
      <Header onReset={resetBoard} onClear={clearBoard} machineCount={machines.length || null} />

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

      <footer className="footer">
        Machine list compiled from{" "}
        <a href={LOCATION.pinballMapUrl} target="_blank" rel="noreferrer">
          Pinball Map
        </a>{" "}
        for {LOCATION.name}. Verify against the live map before it drives anything important.
      </footer>
    </div>
  );
}
