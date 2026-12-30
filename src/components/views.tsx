import { useEffect, useRef } from "react";
import { CapacitorHttp } from "@capacitor/core";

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

export function EtherView() {
  const { tab, station } = useRadio();
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const loadNativeTable = async (query = "") => {
    const base = "https://myradio24.com" + "/ru/table/" + station.id;

    
    
        const url = query
      ? base + "?search=" + encodeURIComponent(query)
      : base + "?abc=" + encodeURIComponent("А");
    
    try {
      const res = await CapacitorHttp.get({
        url,
        headers: { "User-Agent": "Mozilla/5.0 (Linux; Android 13)" },
      });
      const html = typeof res.data === "string" ? res.data : JSON.stringify(res.data);
      iframeRef.current?.contentWindow?.postMessage(
        { type: "TABLE_HTML", html, isSearch: Boolean(query) },
        "*"
      );
    } catch {
      iframeRef.current?.contentWindow?.postMessage({ type: "TABLE_ERR" }, "*");
    }
  };

  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.data?.type === "REQ_TABLE") {
        void loadNativeTable(e.data.query || "");
      } else if (e.data?.type === "SEND_ORDER") {
        const base = "https://myradio24.com" + "/ru/table/" + station.id;
        
        void CapacitorHttp.post({
          url: base,
          headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8" },
          data: e.data.body,
        }).then(() => {
          iframeRef.current?.contentWindow?.postMessage({ type: "ORDER_OK" }, "*");
          void loadNativeTable("");
        });
      }
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [station.id]);

  const src =
    "/table2.html?radio=" +
    encodeURIComponent(station.id) +
    "&accent=" +
    encodeURIComponent(station.theme.accent) +
    "&glow=" +
    encodeURIComponent(station.theme.glow);

  return (
    <section
      className={cn("view", tab === "ether" && "active")}
      style={{
        display: tab === "ether" ? "flex" : "none",
        flexDirection: "column",
        gap: "12px",
        paddingBottom: "84px",
      }}
    >
      <div
        className="panel"
        style={{
          borderColor: station.theme.glow,
          boxShadow: `0 10px 30px ${station.theme.glow}`,
          padding: "12px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "10px",
            paddingBottom: "8px",
            borderBottom: `1px solid ${station.theme.glow}`,
          }}
        >
          <span style={{ color: station.theme.accent, fontSize: "15px", fontWeight: 800 }}>
            СТОЛ ЗАКАЗОВ · {station.name}
          </span>
        </div>
        <iframe
          ref={iframeRef}
          key={station.id}
          src={src}
          onLoad={() => void loadNativeTable("")}
          title="Стол заказов"
          style={{
            width: "100%",
            height: "650px",
            border: "none",
            borderRadius: "8px",
            backgroundColor: "transparent",
          }}
        />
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
        <div style={{ display: "grid", gap: "8px", marginTop: "8px" }}>
          {STATION_LIST.map((st) => {
            const active = st.id === stationId;
            return (
              <div key={st.id} onClick={() => setStation(st.id)}
                style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", overflow: "hidden", padding: "10px", borderRadius: "8px", cursor: "pointer",
                  background: active ? st.theme.badgeBg : "rgba(255,255,255,0.03)", border: active ? `1px solid ${st.theme.accent}` : "1px solid rgba(255,255,255,0.06)" }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 800, fontSize: "13px", color: "#ffffff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {st.name} {active ? "•" : ""}
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
                  <button type="button" onClick={(e) => { e.stopPropagation(); void openExternalLink(st.siteUrl); }}
                    style={{ padding: "8px 11px", borderRadius: "6px", background: "rgba(255,255,255,0.08)", border: `1px solid ${st.theme.accent}`, color: "#ffffff", fontWeight: 800, fontSize: "11px", cursor: "pointer", whiteSpace: "nowrap" }}>
                    САЙТ
                  </button>
                  <button type="button" onClick={(e) => { e.stopPropagation(); void openExternalLink(st.vkUrl); }}
                    style={{ padding: "8px 11px", borderRadius: "6px", background: st.theme.accent, border: "none", color: "#ffffff", fontWeight: 800, fontSize: "11px", cursor: "pointer", whiteSpace: "nowrap" }}>
                    ВК ГРУППА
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
