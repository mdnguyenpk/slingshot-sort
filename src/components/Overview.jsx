import flyer from "../assets/IMG_8064.png";
import { MACHINE_IMAGES } from "../data/machineImages.js";
import { fallbackGradient } from "../utils/tileBackground.js";
import { useQrCode } from "../hooks/useQrCode.js";
import { tournamentUrl } from "../api/matchplay.js";

const SECONDS_PER_TILE = 3.5;
const MIN_DURATION = 24;

function OverviewTile({ machine, isDisabled, tag, showTags }) {
  const image = MACHINE_IMAGES[machine.name];
  const meta = [machine.manufacturer, machine.year].filter(Boolean).join(" · ");

  return (
    <div
      className={`overview__tile${isDisabled ? " overview__tile--disabled" : ""}`}
      style={
        image
          ? { backgroundImage: `url(${image})` }
          : { backgroundImage: fallbackGradient(machine.name) }
      }
    >
      <div className="overview__tile-body">
        <p className="overview__tile-name">
          {machine.name}
          {machine.edition && <span className="overview__tile-edition"> — {machine.edition}</span>}
        </p>
        {meta && <p className="overview__tile-meta">{meta}</p>}
        <div className="overview__badges">
          {isDisabled && <span className="overview__badge overview__badge--disabled">Disabled</span>}
          {showTags && tag && (
            <span className={`overview__badge overview__badge--${tag}`}>
              {tag === "fast" ? "Fast" : "Slow"}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Overview({ machines, disabledIds, tagsById, showTags, tournamentId }) {
  const duration = Math.max(machines.length * SECONDS_PER_TILE, MIN_DURATION);
  const qrCode = useQrCode(tournamentId ? tournamentUrl(tournamentId) : null);

  return (
    <div className="overview">
      <div className="overview__poster">
        <img src={flyer} alt="Flips for Zack's Cake — August 1st, 3PM start, $20 entry" />
        {qrCode && (
          <div className="overview__qr">
            <p className="overview__qr-title">MATCHPLAY QRC</p>
            <img className="overview__qr-image" src={qrCode} alt="QR code" />
          </div>
        )}
      </div>

      <div className="overview__scroll">
        {machines.length === 0 ? (
          <p className="overview__empty">No machines loaded yet.</p>
        ) : (
          <div className="overview__track" style={{ animationDuration: `${duration}s` }}>
            {[...machines, ...machines].map((machine, i) => (
              <OverviewTile
                key={`${machine.id}-${i}`}
                machine={machine}
                isDisabled={disabledIds.has(machine.id)}
                tag={tagsById?.get(machine.id)}
                showTags={showTags}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
