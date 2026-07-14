import MachineCard from "./MachineCard.jsx";

export default function Column({
  config,
  machineIds,
  machinesById,
  isDragOver,
  draggingId,
  selectedId,
  onDragStartCard,
  onDragEndCard,
  onDragOverColumn,
  onDragLeaveColumn,
  onDropColumn,
  onSelect,
  onRemove,
}) {
  const isReceiver = !!selectedId && !machineIds.includes(selectedId);

  return (
    <section
      className={`column column--${config.accent}${isDragOver ? " column--drag-over" : ""}${isReceiver ? " column--receiver" : ""}`}
      onClick={() => {
        if (isReceiver) onDropColumn(selectedId, config.id);
      }}
      onDragOver={(e) => {
        e.preventDefault();
        onDragOverColumn(config.id);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          onDragLeaveColumn(config.id);
        }
      }}
      onDrop={(e) => {
        e.preventDefault();
        const machineId = e.dataTransfer.getData("text/plain");
        onDropColumn(machineId, config.id);
      }}
    >
      <div className="column__header">
        <h2 className="column__title">
          {config.label}
          {config.tag && <span className="column__tag">{config.tag}</span>}
        </h2>
        <span className="column__count">{machineIds.length}</span>
      </div>

      <ul className="column__list">
        {machineIds.map((id) => (
          <MachineCard
            key={id}
            machine={machinesById.get(id)}
            isDragging={draggingId === id}
            isSelected={selectedId === id}
            onDragStart={onDragStartCard}
            onDragEnd={onDragEndCard}
            onSelect={onSelect}
            onRemove={config.id !== "removed" ? onRemove : null}
          />
        ))}
        {machineIds.length === 0 && (
          <li className={`column__empty${isReceiver ? " column__empty--receiver" : ""}`}>
            {isReceiver ? "Tap to place here" : "Drop a machine here"}
          </li>
        )}
      </ul>
    </section>
  );
}
