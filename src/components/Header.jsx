import { LOCATION } from "../data/machines.js";

const MONTH = new Date().toLocaleString("en-US", { month: "long" });

export default function Header({ onReset, onClear, machineCount }) {
  return (
    <header className="marquee">
      <div className="marquee__glow" aria-hidden="true" />
      <div className="marquee__row">
        <div>
          <p className="marquee__eyebrow">{LOCATION.address}</p>
          <h1 className="marquee__title">Slingshot {MONTH} Lineup</h1>
          <p className="marquee__subtitle">
            Drag every machine into Fast (A) or Slow (B).
            {machineCount != null && ` ${machineCount} machines on the board.`}
          </p>
        </div>
        <div className="marquee__actions">
          <button className="marquee__reset" onClick={onReset} type="button">
            Refresh
          </button>
          <button className="marquee__clear" onClick={onClear} type="button">
            Clear data
          </button>
        </div>
      </div>
    </header>
  );
}
