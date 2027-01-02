import { useEffect, useRef, useState } from "react";
import { Browser } from "@capacitor/browser";
import { useRadio } from "../store";
import { isOnAir, STATION_LIST } from "../lib/radio";
import { cn } from "../utils/cn";

import atakaLogo from "../assets/ataka.jpg";
import sinteziLogo from "../assets/sintezi.jpg";
import iridiumLogo from "../assets/iridium.jpg";
import nevermindLogo from "../assets/nevermind.jpg";

const STATION_LOGOS: Record<string, string> = {
  rockataka: atakaLogo,
  sintezi: sinteziLogo,
  iridium: iridiumLogo,
  nevermind: nevermindLogo,
};

async function openExternalLink(rawUrl: string) {
  const normalizedUrl = rawUrl.replace("https://vk.ru", "https://vk.com");
  try {
    await Browser.open({ url: normalizedUrl, presentationStyle: "popover" });
  } catch {
    try {
      window.open(normalizedUrl, "_blank", "noopener,noreferrer");
    } catch {
      window.location.href = normalizedUrl;
    }
  }
}

function GlobeIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}

function VkIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <path d="M13.162 18.994c.609 0 .858-.406.851-.915-.031-1.917.714-2.949 2.059-1.604 1.488 1.488 1.796 2.519 3.603 2.519h3.2c.808 0 1.126-.26 1.126-.668 0-.863-1.421-2.386-2.625-3.504-1.686-1.565-1.765-1.602-.313-3.486 1.801-2.339 4.157-5.336 2.073-5.336h-3.981c-.772 0-.828.435-1.103 1.083-.995 2.347-2.886 5.387-3.604 4.922-.751-.485-.407-2.406-.35-5.261.015-.754.011-1.271-1.141-1.539-.629-.145-1.241-.205-1.809-.205-2.273 0-3.841.953-2.95 1.119 1.571.293 1.42 3.692 1.054 5.16-.638 2.556-3.036-2.024-4.035-4.305-.241-.548-.315-.974-1.175-.974h-3.255c-.492 0-.787.16-.787.516 0 .602 2.96 6.72 5.786 9.77 2.756 2.975 5.48 2.708 7.376 2.708z" />
    </svg>
  );
}

export function EtherView() {
  const { tab, station } = useRadio();
  const boxRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.84);
  const [mountKey, setMountKey] = useState(0);

  useEffect(() => {
    if (tab === "ether") {
      setMountKey((k) => k + 1);
    }
  }, [tab, station.id]);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth || window.innerWidth || 360;
      const nextScale = Math.min(1.15, Math.max(0.68, w / 425));
      setScale(Number(nextScale.toFixed(4)));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener("resize", update);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [tab]);

  const invPct = `${(100 / scale).toFixed(2)}%`;

  return (
    <section
      className={cn("view", tab === "ether" && "active")}
      style={{
        display: tab === "ether" ? "flex" : "none",
        flexDirection: "column",
        padding: 0,
        margin: 0,
        width: "100%",
        overflow: "hidden",
        touchAction: "pan-y",
      }}
    >
      <div
        ref={boxRef}
        onScroll={(e) => {
          if (e.currentTarget.scrollLeft !== 0) {
            e.currentTarget.scrollLeft = 0;
          }
        }}
        style={{
          width: "100%",
          height: "calc(100vh - 235px)",
          minHeight: "500px",
          overflow: "hidden",
          backgroundColor: "#07070a",
          position: "relative",
          touchAction: "pan-y",
        }}
      >
        {tab === "ether" && (
          <iframe
            key={`${station.id}-${mountKey}`}
            src={"https://myradio24.com/ru/table/" + encodeURIComponent(station.id)}
            title="Стол заказов"
            scrolling="yes"
            style={{
              width: invPct,
              height: invPct,
              border: "none",
              display: "block",
              position: "relative",
              left: 0,
              top: 0,
              transform: `scale(${scale})`,
              transformOrigin: "0 0",
              backgroundColor: "#07070a",
              colorScheme: "dark",
              touchAction: "pan-y",
            }}
          />
        )}
      </div>
    </section>
  );
}

export function InfoView() {
  const { tab, station, stationId, setStation, status, quality } = useRadio();
  const onAir = isOnAir(status);
  const currentLogo = STATION_LOGOS[station.id];

  return (
    <section className={cn("view", tab === "info" && "active")}>
      <div className="view-head">
        <div>
          <div className="eyebrow" style={{ color: station.theme.accent }}>ИНФОРМАЦИЯ</div>
          <h1 className="view-title">О РАДИО</h1>
        </div>
        <span className={cn("live-chip", !onAir && "offline")} style={{ borderColor: onAir ? station.theme.accent : undefined }}>
          <span className={cn("live-dot", !onAir && "off")} style={{ background: onAir ? station.theme.accent : undefined }} />
          {onAir ? "LIVE" : "OFFLINE"}
        </span>
      </div>

      <div className="poster" style={{ background: station.theme.bgTint, borderColor: station.theme.glow, padding: "16px", display: "flex", flexDirection: "column", gap: "12px", marginBottom: "14px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", position: "relative", zIndex: 2 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <span className="stamp" style={{ display: "inline-block", marginBottom: "8px" }}>FM · 24/7</span>
            <div className="poster-kicker" style={{ color: station.theme.accent }}>{station.tagline}</div>
            <div className="poster-title" style={{ marginTop: "2px" }}>{station.name}</div>
            <div className="poster-sub">{station.genre}</div>
          </div>
          <div style={{ width: "76px", height: "76px", borderRadius: "12px", overflow: "hidden", border: `2px solid ${station.theme.accent}`, boxShadow: `0 0 18px ${station.theme.glow}`, flexShrink: 0, background: "#111116" }}>
            <img src={currentLogo} alt={station.name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          </div>
        </div>
        <p style={{ position: "relative", zIndex: 2, margin: 0, paddingTop: "10px", borderTop: "1px solid rgba(255,255,255,0.1)", fontSize: "13px", lineHeight: 1.5, color: "rgba(255,255,255,0.88)" }}>
          {station.description}
        </p>
      </div>

      <div className="panel" style={{ borderColor: station.theme.glow, marginBottom: "14px" }}>
        <div className="panel-head">
          <span className="panel-title">ВСЕ СТАНЦИИ СЕТИ</span>
          <span className="panel-note">4 КАНАЛА</span>
        </div>
        <div style={{ display: "grid", gap: "10px", marginTop: "10px" }}>
          {STATION_LIST.map((st) => {
            const active = st.id === stationId;
            const stLogo = STATION_LOGOS[st.id];
            return (
              <div
                key={st.id}
                onClick={() => setStation(st.id)}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                  padding: "12px",
                  borderRadius: "12px",
                  cursor: "pointer",
                  background: active
                    ? `linear-gradient(135deg, ${st.theme.badgeBg}, rgba(13, 13, 18, 0.94))`
                    : "rgba(255,255,255,0.03)",
                  border: active
                    ? `1px solid ${st.theme.accent}`
                    : "1px solid rgba(255,255,255,0.08)",
                  boxShadow: active ? `0 0 16px ${st.theme.glow}` : "none",
                  transition: "all 0.2s ease",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "11px" }}>
                  <div
                    style={{
                      width: "44px",
                      height: "44px",
                      borderRadius: "10px",
                      overflow: "hidden",
                      border: `1.5px solid ${st.theme.accent}`,
                      boxShadow: `0 0 10px ${st.theme.glow}`,
                      flexShrink: 0,
                      background: "#0d0d12",
                    }}
                  >
                    <img
                      src={stLogo}
                      alt={st.name}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        display: "block",
                      }}
                    />
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "6px",
                      }}
                    >
                      <span
                        style={{
                          fontWeight: 800,
                          fontSize: "14px",
                          color: "#ffffff",
                          letterSpacing: "0.02em",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {st.name}
                      </span>

                      {active && (
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "4px",
                            padding: "2px 7px",
                            borderRadius: "999px",
                            background: "rgba(7, 7, 10, 0.78)",
                            border: `1px solid ${st.theme.accent}`,
                            boxShadow: `0 0 8px ${st.theme.glow}`,
                            color: st.theme.accent,
                            fontSize: "9.5px",
                            fontWeight: 800,
                            letterSpacing: "0.06em",
                            flexShrink: 0,
                          }}
                        >
                          ● В ЭФИРЕ
                        </span>
                      )}
                    </div>

                    <div
                      style={{
                        marginTop: "3px",
                        fontSize: "11.5px",
                        color: "rgba(255,255,255,0.68)",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {st.genre}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "8px",
                    width: "100%",
                  }}
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      void openExternalLink(st.siteUrl);
                    }}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "6px",
                      width: "100%",
                      height: "34px",
                      padding: "0 10px",
                      borderRadius: "8px",
                      background: "rgba(255,255,255,0.06)",
                      border: `1px solid ${st.theme.accent}`,
                      color: "#ffffff",
                      fontWeight: 700,
                      fontSize: "11px",
                      letterSpacing: "0.05em",
                      cursor: "pointer",
                    }}
                  >
                    <GlobeIcon />
                    <span>САЙТ</span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      void openExternalLink(st.vkUrl);
                    }}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "6px",
                      width: "100%",
                      height: "34px",
                      padding: "0 10px",
                      borderRadius: "8px",
                      background: st.theme.accent,
                      border: `1px solid ${st.theme.accent}`,
                      boxShadow: `0 0 10px ${st.theme.glow}`,
                      color: "#ffffff",
                      fontWeight: 800,
                      fontSize: "11px",
                      letterSpacing: "0.05em",
                      cursor: "pointer",
                    }}
                  >
                    <VkIcon />
                    <span>ГРУППА ВК</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="spec" style={{ borderColor: station.theme.glow }}>
        <div className="spec-row"><span className="spec-label">ТЕКУЩИЙ ПОТОК</span><span className="spec-value">{quality} KBPS · STEREO</span></div>
        <div className="spec-row"><span className="spec-label">ЭФИР</span><span className="spec-value">{(status?.djname || "AUTO-DJ").toUpperCase()}</span></div>
        <div className="spec-row"><span className="spec-label">РЕЖИМ</span><span className="spec-value">24/7 · БЕЗ РЕКЛАМЫ</span></div>
      </div>

      <div className="footer-note">РАДИОСЕТЬ RA · РОК АТАКА · SINTEZI · IRIDIUM · NEVERMIND</div>
    </section>
  );
}
