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

interface OrderTrack {
  id: string;
  artist: string;
  title: string;
  cover: string;
  length: string;
}

export function EtherView() {
const { tab, station } = useRadio();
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
          <iframe
            key={station.id}
            src={"https://myradio24.com" + "/ru/table/" + encodeURIComponent(station.id)}
            title="Стол заказов"
            style={{
              width: "125%",
              height: "875px",
              border: "none",
              display: "block",
              transform: "scale(0.8)",
              transformOrigin: "0 0",
            }}
          />
        </div>
      </div>
    </section>
  );
  /*

const [tableHtml, setTableHtml] = useState<string>("");
  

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
          <base href="${pageUrl}">
                    
          <base href="https://myradio24.com{encodeURIComponent(station.id)}">
          <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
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
          html = html.replace("</head>", darkCss + "</head>");
        } else {
          html = darkCss + html;
        }

        if (!cancelled) setTableHtml(html);
      } catch {
        if (!cancelled) setTableHtml("<body style='background:#141418;color:#a1a1aa;padding:16px;'>Ошибка загрузки стола заказов</body>");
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

  */

  const [tracks, setTracks] = useState<OrderTrack[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTrack, setSelectedTrack] = useState<OrderTrack | null>(null);
  const [fromName, setFromName] = useState("");
  const [forName, setForName] = useState("");
  const [comment, setComment] = useState("");
  const [queueCount, setQueueCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [isSearchMode, setIsSearchMode] = useState(false);
  const [debugText, setDebugText] = useState("");
  

    const host = "https://myradio24.com";
  const tableEndpoint = host + "/ru/" + "api/";

  const postTableApi = async (params: Record<string, string>) => {
  const body = new URLSearchParams({ port: station.id, v: "5.19", ...params }).toString();
    
        const res = await CapacitorHttp.post({
        
      url: tableEndpoint,
      headers: {
        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
        "X-Requested-With": "XMLHttpRequest",
                "Origin": host,
        "Referer": tableEndpoint,
        
      },
      data: body,
    });
    if (typeof res.data === "string") {
      try {
        return JSON.parse(res.data);
      } catch {
        return res.data;
      }
    }
    return res.data;
  };

  const formatDuration = (val: unknown): string => {
    if (!val) return "";
    const str = String(val).trim();
    if (str.includes(":")) return str;
    const sec = Number(str);
    if (!Number.isFinite(sec) || sec <= 0) return "";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const loadTracksAndQueue = async (query = "") => {
    setLoading(true);
    setStatusMsg(null);
    try {
        const reqParams: Record<string, string> = { act: "table_files" };
      if (query.trim()) {
        reqParams.search = query.trim();
      } else {
        reqParams.rand = "15";
      }
      

      const [filesData, ordersData] = await Promise.all([
        postTableApi(reqParams),
        postTableApi({ act: "table_orders" }).catch(() => null),
      ]);

      if (ordersData) {
        const list = Array.isArray(ordersData)
          ? ordersData
          : ordersData.orders || ordersData.list || [];
        setQueueCount(Array.isArray(list) ? list.length : Number(ordersData.turn || 0));
      }

            const candidate = Array.isArray(filesData)
        ? filesData
        : filesData?.files ||
          filesData?.songs ||
          filesData?.list ||
          filesData?.data ||
          filesData?.table_files ||
          filesData?.result ||
          filesData;

      const rawList = Array.isArray(candidate)
        ? candidate
        : candidate && typeof candidate === "object"
        ? Object.entries(candidate)
            .filter(([, v]) => v && typeof v === "object")
            .map(([k, v]) => ({ id: k, ...(v as Record<string, unknown>) }))
        : [];


      const mapped: OrderTrack[] = [];
      if (Array.isArray(rawList)) {
        for (let i = 0; i < rawList.length; i++) {
          const item = rawList[i] || {};
          let artist = String(item.artist || item.songartist || "").trim();
          let title = String(item.songname || item.songtitle || item.title || item.song || "").trim();

          if (!title && artist.includes(" - ")) {
            const idx = artist.indexOf(" - ");
            title = artist.slice(idx + 3).trim();
            artist = artist.slice(0, idx).trim();
          }
          if (!artist && !title) continue;

          let cover = String(item.img || item.cover || item.picture || "").trim();
          if (cover && !cover.startsWith("http")) {
            cover = host + "/" + cover.replace(/^\/+/, "");
          }

          mapped.push({
            id: String(item.fileid || item.id || i + 1),
            artist: artist || station.name,
            title: title || "Без названия",
            cover,
            length: formatDuration(item.length || item.duration || item.time),
          });
        }
      }

      setTracks(mapped);
      setIsSearchMode(Boolean(query.trim()));
            

    } catch {
      setStatusMsg({ text: "Не удалось загрузить каталог треков.", ok: false });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (tab === "ether") {
      setSelectedTrack(null);
      setSearchQuery("");
      void loadTracksAndQueue("");
    }
  }, [tab, station.id]);

  const handleSendOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTrack || !fromName.trim()) return;

    setSending(true);
    setStatusMsg(null);
    try {
      const resp = await postTableApi({
        act: "table_order",
        fileid: selectedTrack.id,
        songartist: selectedTrack.artist,
        songname: selectedTrack.title,
        from: fromName.trim(),
        for: forName.trim(),
        comment: comment.trim(),
      });

      const errText =
        typeof resp === "object" && resp !== null && (resp.error || resp.err)
          ? String(resp.error || resp.err)
          : "";

      if (errText) {
        setStatusMsg({ text: errText, ok: false });
      } else {
        setStatusMsg({
          text: `Заказ «${selectedTrack.artist} — ${selectedTrack.title}» принят в эфир!`,
          ok: true,
        });
        setSelectedTrack(null);
        setComment("");
        void loadTracksAndQueue(searchQuery);
      }
    } catch {
      setStatusMsg({ text: "Ошибка при отправке заказа.", ok: false });
    } finally {
      setSending(false);
    }
  };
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
          padding: "14px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "8px",
            paddingBottom: "8px",
            borderBottom: `1px solid ${station.theme.glow}`,
          }}
        >
          <span style={{ color: station.theme.accent, fontSize: "15px", fontWeight: 800 }}>
            СТОЛ ЗАКАЗОВ · {station.name}
          </span>
          <span style={{ fontSize: "11px", color: "#a1a1aa", fontWeight: 700 }}>
            В ОЧЕРЕДИ: <b style={{ color: "#fff" }}>{queueCount}</b>
          </span>
        </div>

        <p style={{ margin: 0, fontSize: "12px", color: "#a1a1aa", lineHeight: 1.4 }}>
          Нажмите на любой трек из списка или воспользуйтесь поиском. Если трека нет — укажите его в комментарии!
        </p>

        {statusMsg && (
          <div
            style={{
              marginTop: "10px",
              padding: "10px 12px",
              borderRadius: "8px",
              fontSize: "13px",
              fontWeight: 600,
              background: statusMsg.ok ? "rgba(34, 197, 94, 0.14)" : "rgba(239, 68, 68, 0.14)",
              border: `1px solid ${statusMsg.ok ? "rgba(34, 197, 94, 0.4)" : "rgba(239, 68, 68, 0.4)"}`,
              color: statusMsg.ok ? "#86efac" : "#fca5a5",
            }}
          >
            {statusMsg.text}
          </div>
        )}
      </div>

      {selectedTrack && (
        <form
          onSubmit={handleSendOrder}
          className="panel"
          style={{
            borderColor: station.theme.accent,
            padding: "14px",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "12px", fontWeight: 800, color: station.theme.accent }}>
              ЗАКАЗ ТРЕКА В ЭФИР
            </span>
            <button
              type="button"
              onClick={() => setSelectedTrack(null)}
              style={{
                background: "transparent",
                border: "none",
                color: "#a1a1aa",
                fontSize: "12px",
                cursor: "pointer",
              }}
            >
              ✕ Отмена
            </button>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "10px",
              borderRadius: "8px",
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            {selectedTrack.cover && (
              <img
                src={selectedTrack.cover}
                alt={selectedTrack.title}
                style={{ width: "44px", height: "44px", borderRadius: "6px", objectFit: "cover" }}
              />
            )}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 800, fontSize: "14px", color: "#fff" }}>{selectedTrack.artist}</div>
              <div style={{ fontSize: "13px", color: "#a1a1aa" }}>{selectedTrack.title}</div>
            </div>
          </div>

          <div>
            <label style={{ display: "block", fontSize: "11px", color: "#a1a1aa", marginBottom: "4px", fontWeight: 700 }}>
              ОТ КОГО *
            </label>
            <input
              type="text"
              required
              maxLength={30}
              placeholder="Ваше имя или город"
              value={fromName}
              onChange={(e) => setFromName(e.target.value)}
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: "8px",
                background: "#0d0d12",
                border: "1px solid rgba(255,255,255,0.14)",
                color: "#fff",
                fontSize: "15px",
                outline: "none",
              }}
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: "11px", color: "#a1a1aa", marginBottom: "4px", fontWeight: 700 }}>
              ДЛЯ КОГО
            </label>
            <input
              type="text"
              maxLength={30}
              placeholder="Кому передать привет (необязательно)"
              value={forName}
              onChange={(e) => setForName(e.target.value)}
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: "8px",
                background: "#0d0d12",
                border: "1px solid rgba(255,255,255,0.14)",
                color: "#fff",
                fontSize: "15px",
                outline: "none",
              }}
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: "11px", color: "#a1a1aa", marginBottom: "4px", fontWeight: 700 }}>
              КОММЕНТАРИЙ / ПРИВЕТ
            </label>
            <textarea
              rows={2}
              maxLength={500}
              placeholder="Текст привета или название нужного трека..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: "8px",
                background: "#0d0d12",
                border: "1px solid rgba(255,255,255,0.14)",
                color: "#fff",
                fontSize: "15px",
                outline: "none",
                resize: "none",
              }}
            />
          </div>

          <button
            type="submit"
            disabled={sending}
            style={{
              width: "100%",
              padding: "12px",
              borderRadius: "8px",
              border: "none",
              background: station.theme.accent,
              color: "#fff",
              fontWeight: 800,
              fontSize: "13px",
              textTransform: "uppercase",
              cursor: "pointer",
              opacity: sending ? 0.6 : 1,
            }}
          >
            {sending ? "ОТПРАВКА..." : "ЗАКАЗАТЬ МУЗЫКУ НА РАДИО"}
          </button>
        </form>
      )}
      <div className="panel" style={{ borderColor: station.theme.glow, padding: "12px" }}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void loadTracksAndQueue(searchQuery);
          }}
          style={{ display: "flex", gap: "8px" }}
        >
          <input
            type="text"
            placeholder="Артист или название трека..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              flex: 1,
              minWidth: 0,
              padding: "10px 12px",
              borderRadius: "8px",
              background: "#0d0d12",
              border: "1px solid rgba(255,255,255,0.14)",
              color: "#fff",
              fontSize: "15px",
              outline: "none",
            }}
          />
          <button
            type="submit"
            style={{
              padding: "10px 14px",
              borderRadius: "8px",
              border: "none",
              background: station.theme.accent,
              color: "#fff",
              fontWeight: 800,
              fontSize: "12px",
              cursor: "pointer",
              flexShrink: 0,
            }}
          >
            ПОИСК
          </button>
        </form>

        <div
          style={{
            marginTop: "12px",
            marginBottom: "8px",
            fontSize: "11px",
            fontWeight: 800,
            color: station.theme.accent,
            textTransform: "uppercase",
          }}
        >
          {loading
            ? "ЗАГРУЗКА ТРЕКОВ..."
            : isSearchMode
            ? `РЕЗУЛЬТАТЫ ПОИСКА (${tracks.length}) — НАЖМИТЕ ДЛЯ ЗАКАЗА`
            : `ТРЕКИ В БАЗЕ (${tracks.length}) — НАЖМИТЕ ДЛЯ ЗАКАЗА`}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {!loading && tracks.length === 0 && (
            <div style={{ textAlign: "center", padding: "18px 10px", color: "#71717a", fontSize: "13px" }}>
             Треки не найдены. Введите название или исполнителя в поиск.
              
              
            </div>
          )}

          {tracks.map((track) => (
            <div
              key={track.id + track.title}
              onClick={() => {
                setSelectedTrack(track);
                setStatusMsg(null);
              }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "8px",
                borderRadius: "10px",
                background:
                  selectedTrack?.id === track.id
                    ? station.theme.badgeBg
                    : "rgba(255, 255, 255, 0.03)",
                border:
                  selectedTrack?.id === track.id
                    ? `1px solid ${station.theme.accent}`
                    : "1px solid rgba(255, 255, 255, 0.07)",
                cursor: "pointer",
              }}
            >
              <div
                style={{
                  width: "46px",
                  height: "46px",
                  borderRadius: "6px",
                  overflow: "hidden",
                  background: "#121218",
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: "1px solid rgba(255,255,255,0.08)",
                }}
              >
                {track.cover && !track.cover.includes("nocover") ? (
                  <img
                    src={track.cover}
                    alt={track.title}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                ) : (
                  <span style={{ fontSize: "16px", color: station.theme.accent }}>♪</span>
                )}
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontWeight: 700,
                    fontSize: "13px",
                    color: "#ffffff",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {track.artist}
                </div>
                <div
                  style={{
                    fontSize: "12px",
                    color: "#a1a1aa",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    marginTop: "2px",
                  }}
                >
                  {track.title}
                </div>
              </div>

              {track.length && (
                <div style={{ fontSize: "11px", color: "#71717a", flexShrink: 0 }}>
                  {track.length}
                </div>
              )}
            </div>
          ))}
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
