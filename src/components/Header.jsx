const MONTH = new Date().toLocaleString("en-US", { month: "long" });

const TABS = [
  { id: "sort", label: "Sort" },
  { id: "overview", label: "Lineup" },
  { id: "tournament", label: "Tournament" },
];

export default function Header({
  onReset,
  onClear,
  view,
  onViewChange,
  showTags,
  onToggleTags,
  showQr,
  onToggleQr,
}) {
  return (
    <header className="marquee marquee--tv">
      <div className="marquee__glow" aria-hidden="true" />
      <div className="marquee__row">
        <div className="marquee__brand">
          <h1 className="marquee__title">Slingshot {MONTH} Lineup</h1>
        </div>

        <div className="marquee__tabs" role="tablist">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              className={`marquee__tab${view === tab.id ? " marquee__tab--active" : ""}`}
              onClick={() => onViewChange(tab.id)}
              type="button"
              role="tab"
              aria-selected={view === tab.id}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="marquee__actions">
          {view === "sort" && (
            <>
              <button className="marquee__reset" onClick={onReset} type="button">
                Refresh
              </button>
              <button className="marquee__clear" onClick={onClear} type="button">
                Clear data
              </button>
            </>
          )}
          {view === "overview" && (
            <button
              className={`marquee__switch${showTags ? " marquee__switch--on" : ""}`}
              onClick={onToggleTags}
              type="button"
              role="switch"
              aria-checked={showTags}
            >
              <span className="marquee__switch-label">Fast / Slow</span>
              <span className="marquee__switch-track">
                <span className="marquee__switch-knob" />
              </span>
              <span className="marquee__switch-state">{showTags ? "On" : "Off"}</span>
            </button>
          )}
          {view === "tournament" && (
            <button
              className={`marquee__switch${showQr ? " marquee__switch--on" : ""}`}
              onClick={onToggleQr}
              type="button"
              role="switch"
              aria-checked={showQr}
            >
              <span className="marquee__switch-label">QR Code</span>
              <span className="marquee__switch-track">
                <span className="marquee__switch-knob" />
              </span>
              <span className="marquee__switch-state">{showQr ? "On" : "Off"}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
