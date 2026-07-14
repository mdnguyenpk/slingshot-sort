export default function MachineCard({
  machine,
  isDragging,
  isSelected,
  onDragStart,
  onDragEnd,
  onSelect,
  onRemove,
}) {
  const meta = [machine.manufacturer, machine.year].filter(Boolean).join(" · ");

  return (
    <li
      className={`card${isDragging ? " card--dragging" : ""}${isSelected ? " card--selected" : ""}`}
      draggable
      onClick={(e) => {
        e.stopPropagation();
        onSelect(machine.id);
      }}
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", machine.id);
        e.dataTransfer.effectAllowed = "move";
        onDragStart(machine.id);
      }}
      onDragEnd={onDragEnd}
    >
      <span className="card__handle" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
      <div className="card__body">
        <p className="card__name">
          {machine.name}
          {machine.edition && <span className="card__edition"> — {machine.edition}</span>}
        </p>
        {meta && <p className="card__meta">{meta}</p>}
      </div>
      {onRemove && (
        <button
          className="card__remove"
          onClick={(e) => { e.stopPropagation(); onRemove(machine.id); }}
          aria-label="Move to Removed"
          title="Move to Removed"
          type="button"
        >
          ✕
        </button>
      )}
    </li>
  );
}
