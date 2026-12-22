import { Browser } from "@capacitor/browser";
import { useState } from "react";
import { useRadio } from "../store";
import { getStationStreamUrl, getTrackCover, isOnAir, STATION_LIST } from "../lib/radio";
import { cn } from "../utils/cn";
import { CheckIcon, CopyIcon, RadioIcon } from "./icons";

/* -------------------- ЭФИР, СТОЛ ЗАКАЗОВ И ПЛЕЙЛИСТ -------------------- */
export function EtherView() {
  const {
    tab,
    station,
    status,
    track,
    history,
    quality,
    setQuality,
    playing,
    connecting,
  } = useRadio();

  const [orderOpen, setOrderOpen] = useState(false);
  const cover = getTrackCover(status);
  

  return (
    <section className={cn("view", tab === "ether" && "active")}>
      <div className="view-head">
        <div>
          <div className="eyebrow" style={{ color: station.theme.accent }}>
            ОНЛАЙН-ТРАНСЛЯЦИЯ
          </div>
          <h1 className="view-title">
            ЭФИР <span style={{ color: station.theme.accent }}>· {station.shortName}</span>
          </h1>
        </div>
        <span className="live-chip" style={{ borderColor: station.theme.accent }}>
          <span
            className="live-dot"
            style={{ background: station.theme.accent, boxShadow: `0 0 8px ${station.theme.accent}` }}
          />
          LIVE
        </span>
      </div>

      <div className="now-card" style={{ borderColor: station.theme.glow }}>
        <div
          className="now-cover"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: `linear-gradient(135deg, ${station.theme.accent}, ${station.theme.accentAlt})`,
            color: "#fff",
            fontWeight: 900,
            fontSize: "20px",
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
        <div className="now-info">
          <div className="kicker" style={{ color: station.theme.accent }}>
            СЕЙЧАС ИГРАЕТ · {station.name}
          </div>
          <div className="now-title">{track.title}</div>
          <div className="now-artist">{track.artist}</div>
        </div>
        <div className="now-side">
          <span className="onair-badge" style={{ color: station.theme.accent }}>
            {connecting ? "CONN" : playing ? "PLAY" : "PAUSE"}
          </span>
          <div className={cn("eq", (playing || connecting) && "on")}>
            <span style={{ background: station.theme.accent }} />
            <span style={{ background: station.theme.accent }} />
            <span style={{ background: station.theme.accent }} />
            <span style={{ background: station.theme.accent }} />
          </div>
        </div>
      </div>

      {/* Встроенный стол заказов MyRadio24 */}
      <div className="panel" style={{ borderColor: station.theme.glow }}>
        <div className="panel-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
          <span className="panel-title">СТОЛ ЗАКАЗОВ</span>
          <button
            type="button"
            onClick={() => setOrderOpen((v) => !v)}
            style={{
              background: `linear-gradient(90deg, ${station.theme.accent}, ${station.theme.accentAlt})`,
              color: "#fff",
              border: "none",
              borderRadius: "6px",
              padding: "7px 12px",
              fontWeight: 800,
              fontSize: "11px",
              letterSpacing: "0.5px",
              cursor: "pointer",
              boxShadow: `0 0 12px ${station.theme.glow}`,
            }}
          >
            {orderOpen ? "✕ СКРЫТЬ СТОЛ" : "🎵 ЗАКАЗАТЬ ТРЕК"}
          </button>
        </div>

        {orderOpen ? (
          <div
            style={{
              marginTop: "10px",
              borderRadius: "8px",
              overflow: "hidden",
              border: `1px solid ${station.theme.accent}`,
              background: "#0b0912",
            }}
          >
            <iframe
              src={station.tableUrl}
              title={`Стол заказов ${station.name}`}
              style={{ width: "100%", height: "440px", border: "none", display: "block" }}
            />
          </div>
        ) : (
          <p style={{ margin: "8px 0 0", fontSize: "12px", opacity: 0.72 }}>
            Выбери любимую песню из базы {station.name} — она автоматически попадёт в очередь эфира.
          </p>
        )}
      </div>

      {/* Выбор битрейта */}
      <div className="panel" style={{ borderColor: station.theme.glow }}>
        <div className="panel-head">
          <span className="panel-title">КАЧЕСТВО ПОТОКА</span>
          <span className="panel-note" style={{ color: station.theme.accent }}>
            {quality === 128 ? "ВЫСОКИЙ" : "ЭКОНОМНЫЙ"} РЕЖИМ
          </span>
        </div>
        <div className="channel-grid">
          <button
            className={cn("channel", quality === 128 && "active")}
            style={quality === 128 ? { borderColor: station.theme.accent } : undefined}
            onClick={() => setQuality(128)}
          >
            <b>128</b>
            <span>KBPS · STEREO MP3</span>
          </button>
          {station.stream96 ? (
            <button
              className={cn("channel", quality === 96 && "active")}
              style={quality === 96 ? { borderColor: station.theme.accent } : undefined}
              onClick={() => setQuality(96)}
            >
              <b>96</b>
              <span>KBPS · МОБИЛЬНЫЙ AAC</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* История эфира (Плейлист) */}
      <div className="log" style={{ borderColor: station.theme.glow }}>
        <div className="log-head">
          <span>ПЛЕЙЛИСТ ЭФИРА</span>
          <span>{history.length > 0 ? `${history.length} ТРЕКОВ` : "—"}</span>
        </div>
        {history.length === 0 && (
          <div className="log-row">
            <span className="log-time">--:--</span>
            <span className="log-song">Загрузка последних треков...</span>
          </div>
        )}
        {history.map((h, i) => (
          <div className="log-row" key={`${h.time}-${i}`}>
           <span className="log-time" style={{ color: station.theme.accent, marginRight: "10px" }}>
           {h.time ? h.time.slice(0, 5) : "--:--"}
            </span>
                  
            <span className="log-song">{h.song}</span>
          </div>
        ))}
      </div>

      <div className="stream-note">
        ИСТОЧНИК: {station.name} ({(status?.djname || "AUTO-DJ").toUpperCase()}) · 24/7
      </div>
    </section>
  );
}
/* -------------------- О РАДИО И ВСЕ 4 СТАНЦИИ -------------------- */
export function InfoView() {
  const { tab, station, stationId, setStation, status, quality } = useRadio();
  const [copied, setCopied] = useState(false);
  const onAir = isOnAir(status);
  const url = getStationStreamUrl(station, quality);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch {
        /* noop */
      }
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className={cn("view", tab === "info" && "active")}>
      <div className="view-head">
        <div>
          <div className="eyebrow" style={{ color: station.theme.accent }}>
            ИНФОРМАЦИЯ
          </div>
          <h1 className="view-title">
            О РАДИО <span style={{ color: station.theme.accent }}>· RA</span>
          </h1>
        </div>
        <span className={cn("live-chip", !onAir && "offline")} style={{ borderColor: station.theme.accent }}>
          <span
            className={cn("live-dot", !onAir && "off")}
            style={onAir ? { background: station.theme.accent } : undefined}
          />
          {onAir ? "LIVE" : "OFFLINE"}
        </span>
      </div>

      <div
        className="poster"
        style={{
          background: station.theme.bgTint,
          borderColor: station.theme.glow,
          minHeight: "155px",
        }}
      >
        <div className="poster-overlay" />
        <div className="poster-top">
          <span className="stamp">FM · 24/7</span>
          <span
            className="poster-emblem"
            style={{ background: station.theme.accent, color: "#fff" }}
          >
            {station.shortName}
          </span>
        </div>
        <div className="poster-bottom">
          <div className="poster-kicker" style={{ color: station.theme.accent }}>
            {station.tagline}
          </div>
          <div className="poster-title">{station.name}</div>
          <div className="poster-sub">{station.genre}</div>
        </div>
      </div>

      <p className="about">{station.description}</p>

      {/* Карточки всех 4 станций и их групп ВК */}
      <div className="panel" style={{ borderColor: station.theme.glow, marginBottom: "12px" }}>
        <div className="panel-head">
          <span className="panel-title">ВСЕ СТАНЦИИ СЕТИ</span>
          <span className="panel-note">4 КАНАЛА</span>
        </div>
        <div style={{ display: "grid", gap: "8px", marginTop: "8px" }}>
          {STATION_LIST.map((st) => {
            const active = st.id === stationId;
            return (
              <div
                key={st.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "8px",
                  overflow: "hidden",
                  
                  padding: "10px",
                  borderRadius: "8px",
                  background: active ? st.theme.badgeBg : "rgba(255,255,255,0.03)",
                  border: active ? `1px solid ${st.theme.accent}` : "1px solid rgba(255,255,255,0.08)",
                }}
              >
                <div
                  onClick={() => setStation(st.id)}
                  style={{ cursor: "pointer", flex: 1, minWidth: 0 }}
                >
                  <div style={{ fontWeight: 800, fontSize: "13px", color: "#fff" }}>
                    {st.name} {active ? "●" : ""}
                  </div>
                  <div style={{ fontSize: "11px", opacity: 0.72, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {st.genre}
                  </div>
                </div>
                <a
                  href={st.vkUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => {
                    e.preventDefault();
                    void Browser.open({ url: st.vkUrl });
                  }}
                  
                  style={{
                    padding: "6px 10px",
                    borderRadius: "6px",
                    background: st.theme.accent,
                    color: "#fff",
                    fontWeight: 800,
                    fontSize: "10px",
                    textDecoration: "none",
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                                        
                  }}
                >
                  ВК ГРУППА ↗
                </a>
              </div>
            );
          })}
        </div>
      </div>

      <div className="spec" style={{ borderColor: station.theme.glow }}>
        <div className="spec-row">
          <span className="spec-label">ТЕКУЩИЙ ПОТОК</span>
          <span className="spec-value">{quality} KBPS · STEREO</span>
        </div>
        <div className="spec-row">
          <span className="spec-label">ЭФИР</span>
          <span className="spec-value">{(status?.djname || "AUTO-DJ").toUpperCase()}</span>
        </div>
        <div className="spec-row">
          <span className="spec-label">РЕЖИМ</span>
          <span className="spec-value">24/7 · БЕЗ РЕКЛАМЫ</span>
        </div>
      </div>

      
      
      <div className="footer-note">РАДИОСЕТЬ RA · РОК АТАКА · SiNTEZI · IRIDIUM · NEVERMIND</div>
    </section>
  );
}
