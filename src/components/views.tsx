import { Browser } from "@capacitor/browser";
import { CapacitorHttp } from "@capacitor/core";
import { useCallback, useEffect, useState, type CSSProperties, type FormEvent } from "react";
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

interface OrderItem {
  id: string;
  song: string;
  from?: string;
  for?: string;
}

export function EtherView() {
  const { tab, station } = useRadio();

  const [artist, setArtist] = useState("");
  const [trackTitle, setTrackTitle] = useState("");
  const [fromName, setFromName] = useState("");
  const [forName, setForName] = useState("");
  const [comment, setComment] = useState("");

  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [myQueuePos, setMyQueuePos] = useState<number>(0);
  const [totalQueue, setTotalQueue] = useState<number>(0);

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const tableEndpoint = station.tableUrl;

  const loadOrders = useCallback(async () => {
    try {
      const baseUrl =
        station.id === "rockataka"
          ? ["https://rock-ataka.ru", "zakaz"].join("/")
          : station.tableUrl;

      const res = await CapacitorHttp.get({
        url: baseUrl,
        responseType: "text",
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
        },
      });
      const html = typeof res.data === "string" ? res.data : "";
      const queueMatch = html.match(/Всего в очереди\s*<[^>]*>(\d+)/i);
      if (queueMatch) {
        setTotalQueue(Number(queueMatch[1]) || 0);
      }
    } catch {
      // ignore
    }
  }, [station.id, station.tableUrl]);

  useEffect(() => {
    if (tab !== "ether") return;
    setArtist("");
    setTrackTitle("");
    setFeedback(null);
    void loadOrders();
  }, [tab, station.id, loadOrders]);
  const handleOrderSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!artist.trim() || !trackTitle.trim() || !fromName.trim()) {
      setFeedback({
        type: "err",
        text: "Заполните обязательные поля: Артист*, Название трека* и От кого*.",
      });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      const payload = new URLSearchParams({
        cmd: "table_order",
        songartist: artist.trim(),
        songname: trackTitle.trim(),
        from: fromName.trim(),
        for: forName.trim(),
        comment: comment.trim(),
      });

      let resultText = "";
      try {
        const res = await CapacitorHttp.post({
          url: tableEndpoint,
          headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8" },
          data: payload.toString(),
        });
        resultText = typeof res.data === "string" ? res.data : JSON.stringify(res.data || {});
      } catch {
        const res = await fetch(tableEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8" },
          body: payload.toString(),
        });
        resultText = await res.text();
      }

      if (resultText.toLowerCase().includes("не принимаются")) {
        setFeedback({ type: "err", text: "Сейчас заказы не принимаются, попробуйте позже." });
      } else {
        setFeedback({ type: "ok", text: "Ваш заказ принят и отправлен в эфир!" });
        setOrders((prev) => [
          {
            id: String(Date.now()),
            song: `${artist.trim()} — ${trackTitle.trim()}`,
            from: fromName.trim(),
            for: forName.trim(),
          },
          ...prev,
        ]);
        setMyQueuePos((p) => p + 1);
        setTotalQueue((t) => t + 1);
        setArtist("");
        setTrackTitle("");
        setForName("");
        setComment("");
        void loadOrders();
      }
    } catch {
      setFeedback({ type: "err", text: "Не удалось отправить заказ. Проверьте соединение." });
    } finally {
      setSubmitting(false);
    }
  };

  const labelStyle: CSSProperties = {
    display: "block",
    color: "rgba(255, 255, 255, 0.85)",
    fontSize: "12px",
    fontWeight: 700,
    letterSpacing: "0.4px",
    marginBottom: "6px",
  };

  const inputStyle: CSSProperties = {
    width: "100%",
    boxSizing: "border-box",
    background: "rgba(10, 8, 18, 0.85)",
    border: `1px solid ${station.theme.glow}`,
    borderRadius: "8px",
    color: "#ffffff",
    fontSize: "14px",
    padding: "11px 12px",
    outline: "none",
    marginBottom: "12px",
    fontFamily: "inherit",
  };
  return (
    <section
      className={cn("view", tab === "ether" && "active")}
      style={{ overflowY: "auto", paddingBottom: "90px" }}
    >
      <div
        className="panel"
        style={{
          borderColor: station.theme.glow,
          boxShadow: `0 10px 30px ${station.theme.glow}`,
          padding: "16px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "14px",
            paddingBottom: "10px",
            borderBottom: `1px solid ${station.theme.glow}`,
          }}
        >
                    <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
            <span
              style={{
                color: "rgba(255,255,255,0.75)",
                fontSize: "12px",
                fontWeight: 700,
                letterSpacing: "0.8px",
              }}
            >
              СТОЛ ЗАКАЗОВ
            </span>
            <span
              style={{
                color: station.theme.accent,
                fontSize: "17px",
                fontWeight: 800,
                letterSpacing: "0.5px",
              }}
            >
              {station.name}
            </span>
          </div>
          <span style={{ color: "rgba(255,255,255,0.72)", fontSize: "12px", whiteSpace: "nowrap", flexShrink: 0 }}>
            В очереди: <b style={{ color: "#ffffff" }}>{totalQueue}</b>
          </span>

        </div>

        <form onSubmit={handleOrderSubmit} style={{ marginBottom: "14px" }}>
          <label style={labelStyle}>Артист *</label>
          <input
            type="text"
            value={artist}
            onChange={(e) => setArtist(e.target.value)}
            placeholder="Например: Кино"
            style={inputStyle}
          />

          <label style={labelStyle}>Название трека *</label>
          <input
            type="text"
            value={trackTitle}
            onChange={(e) => setTrackTitle(e.target.value)}
            placeholder="Например: Группа крови"
            style={inputStyle}
          />

          <label style={labelStyle}>От кого *</label>
          <input
            type="text"
            value={fromName}
            onChange={(e) => setFromName(e.target.value)}
            placeholder="Ваше имя"
            style={inputStyle}
          />

          <label style={labelStyle}>Для кого</label>
          <input
            type="text"
            value={forName}
            onChange={(e) => setForName(e.target.value)}
            placeholder="Кому передаёте привет"
            style={inputStyle}
          />

          <label style={labelStyle}>Комментарий</label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={2}
            placeholder="Текст поздравления или пожелания"
            style={{
              ...inputStyle,
              height: "68px",
              minHeight: "68px",
              maxHeight: "68px",
              resize: "none",
            }}
          />

          <div style={{ color: "rgba(255,255,255,0.55)", fontSize: "11px", marginBottom: "12px" }}>
            * — поля обязательные для заполнения
          </div>

          <button
            type="submit"
            disabled={submitting}
            style={{
              width: "100%",
              background: `linear-gradient(135deg, ${station.theme.accent}, ${station.theme.accentAlt})`,
              border: `1px solid ${station.theme.accent}`,
              boxShadow: `0 4px 16px ${station.theme.glow}`,
              borderRadius: "8px",
              color: "#ffffff",
              fontSize: "14px",
              fontWeight: 800,
              padding: "12px",
              cursor: submitting ? "wait" : "pointer",
              textTransform: "uppercase",
              letterSpacing: "0.5px",
            }}
          >
            {submitting ? "Отправка заказа..." : "Заказать музыку на радио"}
          </button>
        </form>

        {feedback && (
          <div
            style={{
              padding: "10px 12px",
              marginBottom: "14px",
              borderRadius: "8px",
              fontSize: "13px",
              background:
                feedback.type === "ok"
                  ? "rgba(46, 160, 67, 0.2)"
                  : "rgba(248, 81, 73, 0.2)",
              border: `1px solid ${feedback.type === "ok" ? "#2ea043" : "#f85149"}`,
              color: "#ffffff",
            }}
          >
            {feedback.text}
          </div>
        )}

        <div>
          <div style={{ color: "#ffffff", fontSize: "13px", fontWeight: 800, marginBottom: "4px" }}>
            Ваши заказы
          </div>
          <div style={{ color: "rgba(255,255,255,0.72)", fontSize: "13px", lineHeight: 1.45 }}>
            Ваш заказ в очереди <b style={{ color: station.theme.accent }}>{myQueuePos}</b>. Всего в очереди{" "}
            <b style={{ color: "#ffffff" }}>{totalQueue}</b>.
          </div>

          {orders.length > 0 && (
            <div style={{ marginTop: "10px", display: "grid", gap: "6px" }}>
              {orders.slice(0, 5).map((ord) => (
                <div
                  key={ord.id}
                  style={{
                    background: station.theme.badgeBg,
                    border: `1px solid ${station.theme.glow}`,
                    padding: "8px 10px",
                    borderRadius: "8px",
                    fontSize: "12px",
                    color: "rgba(255,255,255,0.85)",
                  }}
                >
                  <div style={{ fontWeight: 700, color: "#ffffff", marginBottom: "2px" }}>
                    {ord.song}
                  </div>
                  <div>
                    {ord.from ? `От: ${ord.from} ` : ""}
                    {ord.for ? `Для: ${ord.for}` : ""}
                  </div>
                </div>
              ))}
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
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "8px",
                  overflow: "hidden",
                  padding: "10px",
                  borderRadius: "8px",
                  background: active ? st.theme.badgeBg : "rgba(255,255,255,0.03)",
                  border: active
                    ? `1px solid ${st.theme.accent}`
                    : "1px solid rgba(255,255,255,0.06)",
                }}
              >
                <div
                  onClick={() => setStation(st.id)}
                  style={{ cursor: "pointer", flex: 1, minWidth: 0 }}
                >
                  <div
                    style={{
                      fontWeight: 800,
                      fontSize: "13px",
                      color: "#fff",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {st.name} {active ? "•" : ""}
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0 }}>
                  <a
                    href={st.siteUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => {
                      e.preventDefault();
                      void Browser.open({ url: st.siteUrl });
                    }}
                    style={{
                      padding: "6px 9px",
                      borderRadius: "6px",
                      background: "rgba(255,255,255,0.08)",
                      border: `1px solid ${st.theme.accent}`,
                      color: "#fff",
                      fontWeight: 800,
                      fontSize: "10px",
                      textDecoration: "none",
                      whiteSpace: "nowrap",
                    }}
                  >
                    САЙТ
                  </a>
                  <a
                    href={st.vkUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => {
                      e.preventDefault();
                      void Browser.open({ url: st.vkUrl });
                    }}
                    style={{
                      padding: "6px 9px",
                      borderRadius: "6px",
                      background: st.theme.accent,
                      color: "#fff",
                      fontWeight: 800,
                      fontSize: "10px",
                      textDecoration: "none",
                      whiteSpace: "nowrap",
                    }}
                  >
                    ВК ГРУППА
                  </a>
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
