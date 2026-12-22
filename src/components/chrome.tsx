import atakaLogo from "../assets/r5R4ao-nGdjf_KSQqEjef6avMIzaibXws8LYA6wqAEDmY5f8SF1246VQjXBxCGJdky5evEjlhnURrQdrAsJNsVM0.jpg";
import sinteziLogo from "../assets/RDUwRvtwJtZsIdpTYvmUoeF2rpwno5ohVqogUhgSmGN_-f0usEl37avPVOVEpu6bemjLjrw50poh8AYv77J6QTl0fzTR-Q.jpg";
import iridiumLogo from "../assets/pV8in3lkLpLPEt05C9zvB55g7GRJ3Aovxidc98aNP0PFtz85ODIs0ZQOqIl18tjl7qdOob1S-wbWGFHw0o6ycpkU.jpg";
import nevermindLogo from "../assets/LYQb0-gTOgjKFSd1pfOwwrPI5i52-vwS1UUg.jpg";

const CHANNEL_LOGOS: Record<string, string> = {
  rockataka: atakaLogo,
  sintezi: sinteziLogo,
  iridium: iridiumLogo,
  nevermind: nevermindLogo,
};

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
          const btnLogo = CHANNEL_LOGOS[st.id] || logoImg;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => setStation(st.id)}
              style={{
                padding: "4px",
                borderRadius: "10px",
                border: active ? `2px solid ${st.theme.accent}` : "1px solid rgba(255,255,255,0.14)",
                background: active
                  ? `linear-gradient(135deg, ${st.theme.badgeBg}, rgba(255,255,255,0.08))`
                  : "rgba(12, 10, 20, 0.75)",
                cursor: "pointer",
                boxShadow: active ? `0 0 14px ${st.theme.glow}` : "none",
                transition: "all 0.2s ease",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "3px",
              }}
            >
              <img
                src={btnLogo}
                alt={st.name}
                style={{
                  width: "100%",
                  aspectRatio: "1 / 1",
                  objectFit: "cover",
                  borderRadius: "6px",
                  display: "block",
                }}
              />
              <span
                style={{
                  color: active ? "#ffffff" : "rgba(255,255,255,0.7)",
                  fontWeight: active ? 800 : 600,
                  fontSize: "9px",
                  letterSpacing: "0.3px",
                  textTransform: "uppercase",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  maxWidth: "100%",
                }}
              >
                       {st.name}
                                
              </span>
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
