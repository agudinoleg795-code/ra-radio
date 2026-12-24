import { Browser } from "@capacitor/browser";
import { CapacitorHttp } from "@capacitor/core";
import { useCallback, useEffect, useState, type CSSProperties, type FormEvent } from "react";
import { useRadio } from "../store";
import { getStationStreamUrl, getTrackCover, isOnAir, STATION_LIST } from "../lib/radio";
import { cn } from "../utils/cn";
import { CheckIcon, CopyIcon } from "./icons";

interface OrderItem {
  id: string;
  song: string;
  from?: string;
  for?: string;
}

export function EtherView() {
  const { tab, station, status, track, quality, setQuality } = useRadio();
  const liveCover = getTrackCover(status);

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
      // ignore network error on queue check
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
    color: "#c8d4e3",
    fontSize: "13px",
    fontWeight: 600,
    marginBottom: "6px",
  };

  const inputStyle: CSSProperties = {
    width: "100%",
    boxSizing: "border-box",
    background: "#1c2840",
    border: "1px solid #354769",
    borderRadius: "6px",
    color: "#ffffff",
    fontSize: "14px",
    padding: "10px 12px",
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
        style={{
          background: "#131c2e",
          border: "1px solid rgba(91, 155, 213, 0.2)",
          borderRadius: "10px",
          padding: "16px",
          marginBottom: "14px",
          color: "#d4dfed",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "12px",
          }}
        >
          <span style={{ color: "#5b9bd5", fontSize: "15px", fontWeight: 700 }}>В эфире</span>
          <span style={{ color: "#7086a3", fontSize: "12px" }}>{station.name}</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div
            style={{
              width: "76px",
              height: "76px",
              borderRadius: "8px",
              overflow: "hidden",
              background: "#1c2840",
              border: "1px solid rgba(91, 155, 213, 0.3)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            {liveCover ? (
              <img
                src={liveCover}
                alt={track.title}
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              />
            ) : (
              <span style={{ color: "#5b9bd5", fontSize: "20px", fontWeight: 900 }}>
                {station.shortName}
              </span>
            )}
          </div>

          <div style={{ minWidth: 0, flex: 1 }}>
            <div
              style={{
                color: "#ffffff",
                fontSize: "15px",
                fontWeight: 700,
                marginBottom: "4px",
                lineHeight: 1.3,
              }}
            >
              {track.artist}
            </div>
            <div style={{ color: "#c8d4e3", fontSize: "13px", lineHeight: 1.3 }}>
              {track.title}
            </div>
          </div>
        </div>
      </div>

      <div
        style={{
          background: "#131c2e",
          border: "1px solid rgba(91, 155, 213, 0.2)",
          borderRadius: "10px",
          padding: "16px",
          color: "#d4dfed",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "14px",
            paddingBottom: "10px",
            borderBottom: "1px solid rgba(91, 155, 213, 0.15)",
          }}
        >
          <span style={{ color: "#5b9bd5", fontSize: "17px", fontWeight: 700 }}>
            Стол заказов
          </span>
          <span style={{ color: "#8fa2b8", fontSize: "12px" }}>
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

          <div style={{ color: "#7a8ca3", fontSize: "12px", marginBottom: "12px" }}>
            * — поля обязательные для заполнения
          </div>

          <button
            type="submit"
            disabled={submitting}
            style={{
              width: "100%",
              background: "#2d5a9e",
              border: "1px solid #4a7bc7",
              borderRadius: "6px",
              color: "#ffffff",
              fontSize: "14px",
              fontWeight: 700,
              padding: "12px",
              cursor: submitting ? "wait" : "pointer",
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
              borderRadius: "6px",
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
          <div style={{ color: "#d4dfed", fontSize: "14px", fontWeight: 700, marginBottom: "4px" }}>
            Ваши заказы
          </div>
          <div style={{ color: "#8fa2b8", fontSize: "13px", lineHeight: 1.45 }}>
            Ваш заказ в очереди <b style={{ color: "#ffffff" }}>{myQueuePos}</b>. Всего в очереди{" "}
            <b style={{ color: "#ffffff" }}>{totalQueue}</b>.
          </div>

          {orders.length > 0 && (
            <div style={{ marginTop: "10px", display: "grid", gap: "6px" }}>
              {orders.slice(0, 5).map((ord) => (
                <div
                  key={ord.id}
                  style={{
                    background: "rgba(255, 255, 255, 0.04)",
                    padding: "8px 10px",
                    borderRadius: "6px",
                    fontSize: "12px",
                    color: "#c8d4e3",
                  }}
                >
                  <div style={{ fontWeight: 600, color: "#ffffff", marginBottom: "2px" }}>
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

      <div className="panel" style={{ borderColor: station.theme.glow, marginTop: "14px" }}>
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
        <div className="stream-note">
          ИСТОЧНИК: {station.name} ({(status?.djname || "AUTO-DJ").toUpperCase()})
        </div>
      </div>
    </section>
  );
}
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
            О РАДИО <span style={{ color: station.theme.accent }}>RA</span>
          </h1>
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
                  <div style={{ fontWeight: 800, fontSize: "13px", color: "#fff" }}>
                    {st.name} {active ? "•" : ""}
                  </div>
                  <div
                    style={{
                      fontSize: "11px",
                      opacity: 0.72,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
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
                  ВК ГРУППА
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

      <div className="panel" style={{ borderColor: station.theme.glow, marginTop: "14px" }}>
        <div className="panel-head">
          <span className="panel-title">ПРЯМАЯ ССЫЛКА НА ПОТОК</span>
        </div>
        <div style={{ display: "flex", gap: "8px", alignItems: "center", marginTop: "8px" }}>
          <code style={{ flex: 1, fontSize: "11px", overflow: "hidden", textOverflow: "ellipsis" }}>
            {url}
          </code>
          <button
            onClick={copy}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "4px",
              padding: "6px 10px",
              borderRadius: "6px",
              background: station.theme.accent,
              color: "#fff",
              border: "none",
              fontSize: "11px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {copied ? <CheckIcon /> : <CopyIcon />}
            {copied ? "ГОТОВО" : "КОПИЯ"}
          </button>
        </div>
      </div>

      <div className="footer-note">РАДИОСЕТЬ RA · РОК АТАКА · SINTEZI · IRIDIUM · NEVERMIND</div>
    </section>
  );
}
