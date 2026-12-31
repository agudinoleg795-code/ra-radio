import { useState, useEffect } from "react";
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
  const [tableHtml, setTableHtml] = useState<string>("");

  useEffect(() => {
    const pageUrl =
      "https://myradio24.com" +
      "/ru/table/" +
      encodeURIComponent(station.id);

    const handleMessage = async (ev: MessageEvent) => {
      if (!ev.data || ev.data.type !== "MR24_PROXY") return;
      const { id, method, url, body } = ev.data;
      try {
        const res = await CapacitorHttp.request({
          method: method || "GET",
          url,
          headers: {
            "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
            "X-Requested-With": "XMLHttpRequest",
            "Origin": "https://myradio24.com",
            "Referer": pageUrl,
          },
          data: method === "POST" ? body : undefined,
        });
        const text = typeof res.data === "string" ? res.data : JSON.stringify(res.data);
        (ev.source as Window)?.postMessage(
          { type: "MR24_PROXY_RES", id, status: res.status || 200, text },
          "*"
        );
      } catch {
        (ev.source as Window)?.postMessage(
          { type: "MR24_PROXY_RES", id, status: 500, text: "" },
          "*"
        );
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [station.id]);

  useEffect(() => {
    let cancelled = false;
    const loadDarkTable = async () => {
      setTableHtml("");
      const pageUrl =
        "https://myradio24.com" +
        "/ru/table/" +
        encodeURIComponent(station.id);

      try {
        const res = await CapacitorHttp.get({
          url: pageUrl,
          headers: {
            "User-Agent": "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile Safari/537.36",
            "Referer": "https://rock-ataka.ru",
          },
        });

        let html = String(res.data || "");

        const injectHead = `
          <base href="${pageUrl}">
          <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
          <script>
            (function() {
              var OrigXHR = window.XMLHttpRequest;
              function ProxyXHR() {
                var reqMethod = "GET";
                var reqUrl = "";
                var isApi = false;
                var realXhr = null;
                var fake = {
                  readyState: 0,
                  status: 0,
                  responseText: "",
                  response: "",
                  onreadystatechange: null,
                  onload: null,
                  onerror: null,
                  setRequestHeader: function(k, v) { if (realXhr) realXhr.setRequestHeader(k, v); },
                  getResponseHeader: function() { return ""; },
                  getAllResponseHeaders: function() { return ""; },
                  open: function(method, url) {
                    reqMethod = method;
                    var u = String(url || "");
                    if (u.indexOf("//") === 0) u = "https:" + u;
                    else if (u.indexOf("/") === 0) u = "https://myradio24.com" + u;
                    reqUrl = u;
                    isApi = reqUrl.indexOf("myradio24") !== -1 || reqUrl.indexOf("vmeste.eu") !== -1;
                    if (!isApi) {
                      realXhr = new OrigXHR();
                      return realXhr.open.apply(realXhr, arguments);
                    }
                    fake.readyState = 1;
                  },
                  send: function(body) {
                    if (!isApi && realXhr) {
                      realXhr.onreadystatechange = function() {
                        fake.readyState = realXhr.readyState;
                        fake.status = realXhr.status;
                        fake.responseText = realXhr.responseText;
                        fake.response = realXhr.response;
                        if (typeof fake.onreadystatechange === "function") fake.onreadystatechange();
                      };
                      realXhr.onload = function() { if (typeof fake.onload === "function") fake.onload(); };
                      return realXhr.send.apply(realXhr, arguments);
                    }
                    var reqId = "p_" + Math.random().toString(36).slice(2);
                    var onMsg = function(ev) {
                      if (!ev.data || ev.data.type !== "MR24_PROXY_RES" || ev.data.id !== reqId) return;
                      window.removeEventListener("message", onMsg);
                      var txt = ev.data.text || "";
                      fake.readyState = 4;
                      fake.status = ev.data.status || 200;
                      fake.responseText = txt;
                      fake.response = txt;
                      if (typeof fake.onreadystatechange === "function") fake.onreadystatechange();
                      if (typeof fake.onload === "function") fake.onload();
                    };
                    window.addEventListener("message", onMsg);
                    window.parent.postMessage({
                      type: "MR24_PROXY",
                      id: reqId,
                      method: reqMethod,
                      url: reqUrl,
                      body: body ? String(body) : ""
                    }, "*");
                  }
                };
                return fake;
              }
              window.XMLHttpRequest = ProxyXHR;
            })();
          </script>
          <style>
            * { box-sizing: border-box !important; max-width: 100% !important; }
            html, body {
              background: #141418 !important;
              color: #f4f4f5 !important;
              margin: 0 !important;
              padding: 8px !important;
              overflow-x: hidden !important;
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif !important;
            }
            div, table, tr, td, th, form, p, span, li, ul {
              background-color: transparent !important;
              color: #e4e4e7 !important;
              border-color: rgba(255,255,255,0.12) !important;
            }
            input, textarea, select {
              background: #0d0d12 !important;
              color: #ffffff !important;
              border: 1px solid rgba(255,255,255,0.18) !important;
              border-radius: 8px !important;
              padding: 8px 10px !important;
            }
            button, input[type="submit"], input[type="button"] {
              background: ${station.theme.accent} !important;
              color: #ffffff !important;
              border: none !important;
              border-radius: 8px !important;
              padding: 9px 14px !important;
              font-weight: 700 !important;
            }
            a { color: ${station.theme.accent} !important; }
            img { filter: none !important; border-radius: 6px !important; }
          </style>
        `;

        if (html.includes("</head>")) {
          html = html.replace("</head>", injectHead + "</head>");
        } else {
          html = injectHead + html;
        }

        if (!cancelled) setTableHtml(html);
      } catch {
        if (!cancelled) {
          setTableHtml(
            "<body style='background:#141418;color:#a1a1aa;padding:16px;'>Ошибка загрузки стола заказов</body>"
          );
        }
      }
    };

    loadDarkTable();
    return () => {
      cancelled = true;
    };
  }, [station.id, station.theme.accent]);

  return (
    <section
      className={cn("view", tab === "ether" && "active")}
      style={{
        display: tab === "ether" ? "flex" : "none",
        flexDirection: "column",
        gap: "12px",
        paddingBottom: "84px",
        width: "100%",
        overflowX: "hidden",
      }}
    >
      <div
        className="panel"
        style={{
          borderColor: station.theme.glow,
          boxShadow: `0 10px 30px ${station.theme.glow}`,
          padding: "12px",
          overflow: "hidden",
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

        <div
          style={{
            width: "100%",
            height: "700px",
            borderRadius: "10px",
            overflow: "hidden",
            backgroundColor: "#141418",
          }}
        >
          {tableHtml ? (
            <iframe
              key={station.id}
              srcDoc={tableHtml}
              title="Стол заказов"
              style={{
                width: "100%",
                height: "100%",
                border: "none",
                display: "block",
              }}
            />
          ) : (
            <div style={{ color: "#a1a1aa", textAlign: "center", padding: "40px 12px" }}>
              Загрузка стола заказов...
            </div>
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
