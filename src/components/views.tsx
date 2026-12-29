import { Browser } from "@capacitor/browser";
import { CapacitorHttp } from "@capacitor/core";
import { useEffect, useState } from "react";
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

export function EtherView() {
  const { tab, station } = useRadio();
  const [darkHtml, setDarkHtml] = useState<string>("");

  useEffect(() => {
    if (tab !== "ether") return;
    let cancelled = false;
    setDarkHtml("");

    const darkCss = `
      <base href="https://myradio24.com">
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
      <style>
        html, body {
          background: #0d0b14 !important;
          color: #f2f2f5 !important;
          font-family: -apple-system, BlinkMacSystemFont, sans-serif !important;
          margin: 0 !important;
          padding: 8px !important;
          max-width: 100% !important;
          overflow-x: hidden !important;
          box-sizing: border-box !important;
        }
        * { max-width: 100% !important; box-sizing: border-box !important; }
        table, tbody, tr, td { display: block !important; width: 100% !important; background: transparent !important; color: #f2f2f5 !important; border-color: rgba(255,255,255,0.12) !important; }
        tr { padding: 8px 0 !important; border-bottom: 1px solid rgba(255,255,255,0.1) !important; }
        td { padding: 2px 0 !important; }
        h1, h2, h3, b, strong { color: #ffffff !important; }
        a { color: ${station.theme.accent} !important; text-decoration: none !important; padding: 3px 5px !important; display: inline-block !important; }
        input[type="text"], textarea, select {
          width: 100% !important;
          background: #181424 !important;
          color: #ffffff !important;
          border: 1px solid ${station.theme.accent} !important;
          border-radius: 8px !important;
          padding: 10px !important;
          margin-bottom: 8px !important;
          font-size: 14px !important;
        }
        input[type="submit"], button {
          width: 100% !important;
          background: ${station.theme.accent} !important;
          color: #ffffff !important;
          border: none !important;
          border-radius: 8px !important;
          padding: 11px !important;
          font-weight: 700 !important;
          font-size: 14px !important;
          cursor: pointer !important;
        }
        div[style*="background"] { background: #161222 !important; color: #ffffff !important; border-color: ${station.theme.accent} !important; }
      </style>
    `;

    CapacitorHttp.get({ url: `${station.tableUrl}?_=${Date.now()}`, responseType: "text" })
      .then((res) => {
        if (cancelled) return;
        const raw = typeof res.data === "string" ? res.data : "";
        const injected = raw.includes("<head>")
          ? raw.replace("<head>", `<head>${darkCss}`)
          : `${darkCss}${raw}`;
        setDarkHtml(injected);
      })
      .catch(() => {
        if (!cancelled) setDarkHtml("FALLBACK");
      });

    return () => {
      cancelled = true;
    };
  }, [tab, station.id, station.tableUrl, station.theme.accent]);

  return (
    <section
      className={cn("view", tab === "ether" && "active")}
      style={{
        display: tab === "ether" ? "flex" : "none",
        flexDirection: "column",
        height: "100%",
        paddingBottom: "76px",
      }}
    >
      <div
        className="panel"
        style={{
          borderColor: station.theme.glow,
          boxShadow: `0 10px 30px ${station.theme.glow}`,
          padding: "10px",
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minHeight: "480px",
        }}
      >
        <div
          style={{
            marginBottom: "8px",
            paddingBottom: "8px",
            borderBottom: `1px solid ${station.theme.glow}`,
          }}
        >
          <span style={{ color: station.theme.accent, fontSize: "15px", fontWeight: 800 }}>
            СТОЛ ЗАКАЗОВ · {station.name}
          </span>
        </div>

        <div
          style={{
            width: "100%",
            flex: 1,
            minHeight: "440px",
            overflow: "hidden",
            borderRadius: "8px",
            background: "#0d0b14",
            border: `1px solid ${station.theme.glow}`,
            display: "flex",
          }}
        >
          {!darkHtml ? (
            <div style={{ padding: "16px", color: "rgba(255,255,255,0.7)", fontSize: "13px" }}>
              Загрузка стола заказов...
            </div>
          ) : darkHtml === "FALLBACK" ? (
            <iframe
              key={station.id}
              src={station.tableUrl}
              title={`Стол заказов ${station.name}`}
              style={{ width: "100%", flex: 1, border: "none", background: "#0d0b14" }}
            />
          ) : (
            <iframe
              key={`${station.id}_dark`}
              srcDoc={darkHtml}
              title={`Стол заказов ${station.name}`}
              style={{ width: "100%", flex: 1, border: "none", background: "#0d0b14" }}
            />
          )}
        </div>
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
          <div className="eyebrow" style={{ color: station.theme.accent }}>
            ИНФОРМАЦИЯ
          </div>
          <h1 className="view-title">О РАДИО</h1>
        </div>
        <span
          className={cn("live-chip", !onAir && "offline")}
          style={{ borderColor: onAir ? station.theme.accent : undefined }}
        >
          <span
            className={cn("live-dot", !onAir && "off")}
            style={{ background: onAir ? station.theme.accent : undefined }}
          />
          {onAir ? "LIVE" : "OFFLINE"}
        </span>
      </div>

      <div
        className="poster"
        style={{
          background: station.theme.bgTint,
          borderColor: station.theme.glow,
          padding: "16px",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
          marginBottom: "14px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            position: "relative",
            zIndex: 2,
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <span className="stamp" style={{ display: "inline-block", marginBottom: "8px" }}>
              FM · 24/7
            </span>
            <div className="poster-kicker" style={{ color: station.theme.accent }}>
              {station.tagline}
            </div>
            <div className="poster-title" style={{ marginTop: "2px" }}>
              {station.name}
            </div>
            <div className="poster-sub">{station.genre}</div>
          </div>

          <div
            style={{
              width: "76px",
              height: "76px",
              borderRadius: "12px",
              overflow: "hidden",
              border: `2px solid ${station.theme.accent}`,
              boxShadow: `0 0 18px ${station.theme.glow}`,
              flexShrink: 0,
              background: "#111116",
            }}
          >
            <img
              src={currentLogo}
              alt={station.name}
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
          </div>
        </div>

        <p
          style={{
            position: "relative",
            zIndex: 2,
            margin: 0,
            paddingTop: "10px",
            borderTop: "1px solid rgba(255,255,255,0.1)",
            fontSize: "13px",
            lineHeight: 1.5,
            color: "rgba(255,255,255,0.88)",
          }}
        >
          {station.description}
        </p>
      </div>
      <div className="panel" style={{ borderColor: station.theme.glow, marginBottom: "14px" }}>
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
                onClick={() => setStation(st.id)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "8px",
                  overflow: "hidden",
                  padding: "10px",
                  borderRadius: "8px",
                  cursor: "pointer",
                  background: active ? st.theme.badgeBg : "rgba(255,255,255,0.03)",
                  border: active
                    ? `1px solid ${st.theme.accent}`
                    : "1px solid rgba(255,255,255,0.06)",
                }}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontWeight: 800,
                      fontSize: "13px",
                      color: "#ffffff",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {st.name} {active ? "•" : ""}
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      void openExternalLink(st.siteUrl);
                    }}
                    style={{
                      padding: "8px 11px",
                      borderRadius: "6px",
                      background: "rgba(255,255,255,0.08)",
                      border: `1px solid ${st.theme.accent}`,
                      color: "#ffffff",
                      fontWeight: 800,
                      fontSize: "11px",
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                    }}
                  >
                    САЙТ
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      void openExternalLink(st.vkUrl);
                    }}
                    style={{
                      padding: "8px 11px",
                      borderRadius: "6px",
                      background: st.theme.accent,
                      border: "none",
                      color: "#ffffff",
                      fontWeight: 800,
                      fontSize: "11px",
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                    }}
                  >
                    ВК ГРУППА
                  </button>
                </div>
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

      <div className="footer-note">РАДИОСЕТЬ RA · РОК АТАКА · SINTEZI · IRIDIUM · NEVERMIND</div>
    </section>
  );
}
