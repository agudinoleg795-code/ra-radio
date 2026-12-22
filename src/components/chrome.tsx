import logoImg from "../assets/logo.png";
import { useEffect, useState, type ReactNode } from "react";
import { useRadio, type Tab } from "../store";
import { getTrackCover, STATION_LIST } from "../lib/radio";

import { cn } from "../utils/cn";
import {
  DiscIcon,
  InfoIcon,
  ListIcon,
  PauseIcon,
  PlayIcon,
} from "./icons";

function Ticker() {
  const { station, quality } = useRadio();
  const group = (
    <div className="ticker-group" aria-hidden="true">
      <span>{station.name}</span>
      <i className="ticker-sep" />
      <b>{station.genre.toUpperCase()}</b>
      <i className="ticker-sep" />
      <span>AUTO-DJ · 24/7</span>
      <i className="ticker-sep" />
      <span>{quality} KBPS</span>
      <i className="ticker-sep" />
      <b>4 КАНАЛА В ОДНОМ ЭФИРЕ</b>
      <i className="ticker-sep" />
    </div>
  );

  return (
    <div className="ticker">
      <div className="ticker-track">
        {group}
        {group}
      </div>
    </div>
  );
}

export function TopBar() {
  const { status, quality, station, stationId, setStation } = useRadio();
  const onAir = status ? Number(status.online) === 1 : true;
  const [clock, setClock] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setClock(new Date()), 20000);
    return () => clearInterval(id);
  }, []);

  const hhmm = `${String(clock.getHours()).padStart(2, "0")}:${String(clock.getMinutes()).padStart(2, "0")}`;

  return (
    <header className="topbar" style={{ borderBottomColor: station.theme.glow }}>
      <div className="topbar-row">
                  <div
            className="mark"
            style={{
              background: "#111116",
              boxShadow: `0 0 16px ${station.theme.glow}`,
              overflow: "hidden",
              padding: 0,
            }}
          >
            <img
              src={logoImg}
              
              alt="RA"
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
          </div>
        
        <div className="brand-copy">
          <div className="brand-kicker" style={{ color: station.theme.accent }}>
            {station.tagline}
          </div>
          <div className="brand-name">
            {station.name}
          </div>
        </div>
        <div className="top-actions">
          <span className="live-badge" style={{ borderColor: station.theme.accent }}>
            <span
              className={cn("live-dot", !onAir && "off")}
              style={onAir ? { background: station.theme.accent, boxShadow: `0 0 8px ${station.theme.accent}` } : undefined}
            />
            {onAir ? "LIVE" : "OFF"}
          </span>
        </div>
      </div>

      {/* Быстрый переключатель 4 станций */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: "6px",
          marginTop: "10px",
          marginBottom: "8px",
        }}
      >
        {STATION_LIST.map((st) => {
          const active = st.id === stationId;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => setStation(st.id)}
              style={{
                padding: "7px 4px",
                borderRadius: "8px",
                border: active ? `1px solid ${st.theme.accent}` : "1px solid rgba(255,255,255,0.1)",
                background: active
                  ? `linear-gradient(135deg, ${st.theme.badgeBg}, rgba(255,255,255,0.06))`
                  : "rgba(12, 10, 20, 0.65)",
                color: active ? "#ffffff" : "rgba(255,255,255,0.62)",
                fontWeight: active ? 800 : 600,
                fontSize: "10px",
                letterSpacing: "0.4px",
                textTransform: "uppercase",
                cursor: "pointer",
                boxShadow: active ? `0 0 12px ${st.theme.glow}` : "none",
                transition: "all 0.2s ease",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {st.name}
            </button>
          );
        })}
      </div>

      <div className="status-strip">
        <div className="status-cell">
          <span>КАНАЛ</span>
          <b style={{ color: station.theme.accent }}>{station.shortName} · LIVE</b>
        </div>
        <div className="status-cell">
          <span>ПОТОК</span>
          <b className="orange">{quality} KBPS</b>
        </div>
        <div className="status-cell">
          <span>ВРЕМЯ</span>
          <b>{hhmm}</b>
        </div>
      </div>

      <Ticker />
    </header>
  );
}

const NAV: { id: Tab; label: string; icon: ReactNode }[] = [
  { id: "player", label: "Плеер", icon: <DiscIcon /> },
  { id: "ether", label: "Эфир и Заказ", icon: <ListIcon /> },
  { id: "info", label: "О радио", icon: <InfoIcon /> },
];

export function BottomNav() {
  const { tab, setTab, station } = useRadio();

  return (
    <nav className="bottom-nav">
      {NAV.map((n) => {
        const active = tab === n.id;
        return (
          <button
            key={n.id}
            className={cn("nav-item", active && "active")}
            style={active ? { color: station.theme.accent } : undefined}
            onClick={() => setTab(n.id)}
          >
            <span className="nav-ico">{n.icon}</span>
            <span>{n.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

export function MiniPlayer() {
  const { tab, setTab, playing, togglePlay, track, status, station } = useRadio();
  const cover = getTrackCover(status);
  
  if (tab === "player") return null;

  return (
    <div className="dock" style={{ borderColor: station.theme.glow }}>
      <div
        className="dock-cover"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: `linear-gradient(135deg, ${station.theme.accent}, ${station.theme.accentAlt})`,
          color: "#fff",
          fontWeight: 900,
          fontSize: "14px",
          overflow: "hidden",
          
        }}
      >
                {cover ? (
          <img
            src={cover}
            alt={track.title}
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
            style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "inherit", display: "block" }}
          />
        ) : (
          station.shortName
        )}
        
      </div>
      <div className="dock-info" onClick={() => setTab("player")}>
        <div className="dock-title">{track.title}</div>
        <div className="dock-sub">{station.name} • {track.artist}</div>
      </div>
      <div className={cn("dock-vu", playing && "on")}>
        <i style={{ background: station.theme.accent }} />
        <i style={{ background: station.theme.accent }} />
        <i style={{ background: station.theme.accent }} />
        <i style={{ background: station.theme.accent }} />
      </div>
      <button
        className="dock-play"
        style={{ background: station.theme.accent }}
        onClick={togglePlay}
        aria-label={playing ? "Пауза" : "Слушать"}
      >
        {playing ? <PauseIcon /> : <PlayIcon />}
      </button>
    </div>
  );
}
