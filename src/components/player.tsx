import { useEffect, useState, type CSSProperties } from "react";
import { useRadio } from "../store";
import { getTrackCover } from "../lib/radio";

import { cn } from "../utils/cn";
import {
  ChevronRightIcon,
  MoonIcon,
  MuteIcon,
  PauseIcon,
  PlayIcon,
  VolIcon,
} from "./icons";

const WAVE = [
  7, 12, 8, 15, 10, 6, 13, 9, 16, 7, 11, 6, 14, 10, 17, 8, 12, 6, 15, 9, 13, 7, 16, 10, 8, 14, 11, 6,
];

export function PlayerView() {
  const {
    tab,
    setTab,
    station,
    playing,
    connecting,
    togglePlay,
    quality,
    setQuality,
    volume,
    setVolume,
    toggleMute,
    status,
    track,
    history,
    playbackError,
    sleep,
    sleepRemaining,
    armSleepMins,
    armSleepTrack,
    cancelSleep,
  } = useRadio();
  const cover = getTrackCover(status);
  
  const [sleepMenuOpen, setSleepMenuOpen] = useState(false);

  useEffect(() => {
    if (!sleepMenuOpen) return;
    const close = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (!t.closest(".sleep-menu") && !t.closest(".sleep-btn")) setSleepMenuOpen(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [sleepMenuOpen]);

  const sleepLabel = !sleep
    ? "СОН"
    : sleep.kind === "track"
      ? "ТРЕК"
      : `${String(Math.floor(sleepRemaining / 60)).padStart(2, "0")}:${String(sleepRemaining % 60).padStart(2, "0")}`;

  const connLabel = playbackError
    ? "ОШИБКА СВЯЗИ"
    : connecting
      ? "ПОДКЛЮЧЕНИЕ…"
      : playing
        ? "В ЭФИРЕ"
        : "ПАУЗА";

  return (
    <section className={cn("view", tab === "player" && "active")}>
      <div
        className={cn("hero", (playing || connecting) && "playing")}
        style={{
          borderColor: station.theme.glow,
          boxShadow: `0 12px 35px ${station.theme.glow}`,
          background: station.theme.bgTint,
        }}
      >
        <div className="hero-shade" />
        <span className="hc tl" style={{ borderColor: station.theme.accent }} />
        <span className="hc tr" style={{ borderColor: station.theme.accent }} />
        <span className="hc bl" style={{ borderColor: station.theme.accent }} />
        <span className="hc br" style={{ borderColor: station.theme.accent }} />

        <div style={{ position: "relative", zIndex: 2, paddingTop: "12px", paddingLeft: "10px", marginBottom: "12px" }}>
                        
                       
                        
            <div
              className="hero-title"
              style={{
                fontSize: "14px",
                lineHeight: 1.25,
                width: "100%",
                marginBottom: "4px",
              }}
            >
              {track.title}
            </div>
            <div
              className="hero-artist"
              style={{
                fontSize: "11px",
                width: "100%",
              }}
            >
              {track.artist}
            </div>
          </div>

                    <div
            style={{
              position: "relative",
              zIndex: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "12px",
              paddingLeft: "10px",
              marginTop: "12px",
            }}
          >
                      
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                gap: "8px",
              }}
            >
                 <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                <span className="chip-live" style={{ borderColor: station.theme.accent }}>
                  <span
                    className="live-dot"
                    style={{ background: station.theme.accent, boxShadow: `0 0 8px ${station.theme.accent}` }}
                  />
                  LIVE
                </span>
                <div className="hero-kicker" style={{ color: station.theme.accent, margin: 0 }}>
                  СЕЙЧАС В ЭФИРЕ
                </div>
              </div>
              <span className="chip-code" style={{ color: station.theme.accent }}>
                {quality === 96 ? "AAC" : "MP3"} · {quality} KBPS
              </span>

            </div>

             <div className="hero-cover-wrap" style={{ position: "relative", top: "-8px", marginRight: "10px", width: "76px", height: "76px", flexShrink: 0 }}>
                        
                          
            
                          
                          
                          
                        
              
              <div
                className="hero-cover"
                  
                  
                
                style={{
                width: "76px",
                height: "76px",
                transform: "none",
                  
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  background: cover ? "#111116" : `linear-gradient(135deg, ${station.theme.accent} 0%, #111116 100%)`,
                  
                  border: `2px solid ${station.theme.accent}`,
                  boxShadow: `0 0 24px ${station.theme.glow}`,
                  color: "#ffffff",
                  userSelect: "none",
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
                  <>
                    <span style={{ fontSize: "26px", fontWeight: 900, letterSpacing: "1px" }}>
                      {station.shortName}
                    </span>
                    <span
                      style={{
                        fontSize: "8px",
                        fontWeight: 800,
                        letterSpacing: "1.2px",
                        marginTop: "4px",
                        opacity: 0.9,
                        textTransform: "uppercase",
                      }}
                    >
                      {station.name}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

      </div>

      <div className="signal-row">
        <span className="signal-label">СИГНАЛ</span>
        <div className={cn("signal-wave", (playing || connecting) && "on")}>
          {WAVE.map((h, i) => (
            <span
              key={i}
              style={
                {
                  height: `${h}px`,
                  animationDelay: `${-i * 0.055}s`,
                  background: station.theme.accent,
                } as CSSProperties
              }
            />
          ))}
        </div>
        <span className="signal-dj" style={{ color: station.theme.accent }}>
          {status?.djname?.toUpperCase() || "AUTO-DJ"}
        </span>
      </div>

      {playbackError ? (
        <div className="stream-alert err">
          <span className="sa-text">{playbackError}</span>
          <span className="sa-actions">
            <button onClick={togglePlay}>ПОВТОРИТЬ</button>
          </span>
        </div>
      ) : null}
            {/* Плейлист последних треков прямо на главном экране */}
      <div
        className="queue"
        style={{
          borderColor: station.theme.glow,
          padding: "8px 10px",
          gap: "4px",
        }}
      >
        <div className="queue-head" style={{ marginBottom: "2px" }}>
          <span className="next-kicker" style={{ fontSize: "10px" }}>
            ИГРАЛИ В ЭФИРЕ {history.length > 0 ? `· ${history.length}` : ""}
          </span>
          <button
            className="queue-all"
            style={{ color: station.theme.accent, fontSize: "10px" }}
            onClick={() => setTab("ether")}
          >
            ЗАКАЗАТЬ ТРЕК <ChevronRightIcon />
          </button>
        </div>

        {history.length === 0 ? (
          <div className="queue-row" style={{ padding: "3px 0" }}>
            <span className="queue-idx" style={{ color: station.theme.accent, fontSize: "11px" }}>--:--</span>
            <span className="queue-name" style={{ fontSize: "12px" }}>Загрузка плейлиста...</span>
          </div>
        ) : (
                    history.slice(0, 4).map((h, i) => (
            <div
              key={`${h.time}-${i}`}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "4px 0",
                borderBottom: i < 3 ? "1px solid rgba(255,255,255,0.06)" : "none",
              }}
            >
              <span
                style={{
                  color: station.theme.accent,
                  fontSize: "11px",
                  fontFamily: "monospace",
                  flexShrink: 0,
                }}
              >
                {h.time ? h.time.slice(0, 5) : "--:--"}
              </span>
              <span
                style={{
                  color: "#ffffff",
                  fontSize: "12px",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  flex: 1,
                }}
              >
                {(h.song || "")
                  .replace(/&#039;/g, "'")
                  .replace(/&quot;/g, '"')
                  .replace(/&amp;/g, "&")}
              </span>
              {i === 0 ? (
                <span
                  className="queue-tag"
                  style={{ fontSize: "9px", flexShrink: 0 }}
                >
                  БЫЛ
                </span>
              ) : null}
            </div>
          ))

        )}
      </div>

      <div
        className={cn("deck", (playing || connecting) && "playing")}
        style={{ borderColor: station.theme.glow }}
      >
        <div className="deck-head">
          <span>ДЕКА · {station.name}</span>
          <span className={cn("deck-state", connecting && "wait", playing && "on", playbackError && "err")}>
            {connLabel}
          </span>
          <div className={cn("vu", (playing || connecting) && "on")}>
            {Array.from({ length: 9 }).map((_, i) => (
              <i key={i} style={{ background: station.theme.accent }} />
            ))}
          </div>
        </div>

        <div className="deck-main">
          <div className="deck-side">
            <span className="micro">КАЧЕСТВО</span>
            <div className="q-toggle">
              <button
                className={cn("q-btn", quality === 128 && "active")}
                style={quality === 128 ? { background: station.theme.accent, color: "#fff" } : undefined}
                onClick={() => setQuality(128)}
              >
                128
              </button>
              {station.stream96 ? (
                <button
                  className={cn("q-btn", quality === 96 && "active")}
                  style={quality === 96 ? { background: station.theme.accent, color: "#fff" } : undefined}
                  onClick={() => setQuality(96)}
                >
                  96
                </button>
              ) : null}
            </div>
            <span className="q-hint" style={{ color: station.theme.accent }}>
              {quality === 96 ? "ЭКОНОМ AAC" : "STEREO HD"}
            </span>
          </div>

          <div className="play-wrap">
            <span
              className={cn("play-ring", connecting && "fast")}
              style={{ borderColor: station.theme.accent }}
            />
            <button
              className={cn("play-btn", !playing && !connecting && "paused")}
              style={{
                background: `linear-gradient(135deg, ${station.theme.accent}, ${station.theme.accentAlt})`,
                boxShadow: `0 0 24px ${station.theme.glow}`,
              }}
              onClick={togglePlay}
              aria-label={playing ? "Пауза" : connecting ? "Подключение" : "Слушать радио"}
              aria-busy={connecting}
            >
              {connecting ? <span className="btn-spin" /> : playing ? <PauseIcon /> : <PlayIcon />}
            </button>
          </div>

          <div className="deck-side right">
            <span className="micro">ТАЙМЕР СНА</span>
            <div className="sleep-wrap">
              <div className={cn("sleep-menu", sleepMenuOpen && "open")}>
                <div className="sm-note">ОТКЛЮЧИТЬ ЭФИР ЧЕРЕЗ</div>
                {[15, 30, 60].map((m) => (
                  <button
                    key={m}
                    onClick={() => {
                      armSleepMins(m);
                      setSleepMenuOpen(false);
                    }}
                  >
                    {m} минут
                  </button>
                ))}
                <button
                  onClick={() => {
                    armSleepTrack();
                    setSleepMenuOpen(false);
                  }}
                >
                  До конца трека
                </button>
              </div>
              <button
                className={cn("sleep-btn", sleep && "armed")}
                style={sleep ? { borderColor: station.theme.accent, color: station.theme.accent } : undefined}
                onClick={() => {
                  if (sleep) {
                    cancelSleep();
                    setSleepMenuOpen(false);
                  } else {
                    setSleepMenuOpen((o) => !o);
                  }
                }}
                aria-label="Таймер сна"
              >
                <MoonIcon />
                <span className="sl-text">{sleepLabel}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="deck-vol">
          <button className="vol-btn" onClick={toggleMute} aria-label="Звук">
            {volume === 0 ? <MuteIcon /> : <VolIcon />}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            className="vol-slider"
            style={{ "--vol": `${Math.round(volume * 100)}%`, accentColor: station.theme.accent } as CSSProperties}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            aria-label="Громкость"
          />
          <span className="vol-value">{Math.round(volume * 100)}%</span>
        </div>
      </div>

            <div className="queue" style={{ borderColor: station.theme.glow }}>
        <div className="queue-head">
          <span className="next-kicker">
            ПЛЕЙЛИСТ ЭФИРА {history.length > 0 ? `· ${history.length}` : ""}
          </span>
          <button
            className="queue-all"
            style={{ color: station.theme.accent }}
            onClick={() => setTab("ether")}
          >
            ЗАКАЗАТЬ ТРЕК <ChevronRightIcon />
          </button>
        </div>

        {history.length === 0 ? (
          <div className="queue-row">
            <span className="queue-idx" style={{ color: station.theme.accent }}>--:--</span>
            <span className="queue-name">Загрузка последних треков...</span>
          </div>
        ) : (
          history.map((h, i) => (
            <div
              className="queue-row"
              key={`${h.time}-${i}`}
              style={{ cursor: "default" }}
            >
              <span className="queue-idx" style={{ color: station.theme.accent }}>
                {h.time ? h.time.slice(0, 5) : "--:--"}
              </span>
              <span className="queue-name">{h.song}</span>
              {i === 0 ? <span className="queue-tag">ИГРАЛ</span> : null}
            </div>
          ))
        )}
      </div>


      <div className="player-note">{station.name} · ПРЯМОЙ ПОТОК · 24/7</div>
    </section>
  );
}
