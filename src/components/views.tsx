import { Browser } from "@capacitor/browser";
import { CapacitorHttp } from "@capacitor/core";
import { useCallback, useEffect, useState, type CSSProperties, type FormEvent } from "react";
import { useRadio } from "../store";
import { getStationStreamUrl, getTrackCover, isOnAir, STATION_LIST } from "../lib/radio";
import { cn } from "../utils/cn";
import { CheckIcon, CopyIcon } from "./icons";

interface TrackItem {
  id: string;
  artist: string;
  title: string;
  duration?: string;
  cover?: string;
}

interface OrderItem {
  id: string;
  song: string;
  from?: string;
  for?: string;
}

const LAT_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const CYR_LETTERS = "АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЭЮЯ".split("");

export function EtherView() {
  const { tab, station, status, track, quality, setQuality } = useRadio();
  const liveCover = getTrackCover(status);

  const [artist, setArtist] = useState("");
  const [trackTitle, setTrackTitle] = useState("");
  const [fromName, setFromName] = useState("");
  const [forName, setForName] = useState("");
  const [comment, setComment] = useState("");
  const [selectedFileId, setSelectedFileId] = useState("");
  const [formOpen, setFormOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [activeAbc, setActiveAbc] = useState<string>("all");

  const [tracks, setTracks] = useState<TrackItem[]>([]);
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [myQueuePos, setMyQueuePos] = useState<number>(0);
  const [totalQueue, setTotalQueue] = useState<number>(0);

  const [loadingTracks, setLoadingTracks] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const tableEndpoint = station.tableUrl;

  const loadTracks = useCallback(
    async (opts?: { search?: string; abc?: string }) => {
      setLoadingTracks(true);
      try {
        const baseUrl =
          station.id === "rockataka"
            ? ["https://rock-ataka.ru", "zakaz"].join("/")
            : station.tableUrl;

        const params = new URLSearchParams();
        if (opts?.search && opts.search.trim()) {
          params.set("search", opts.search.trim());
        } else if (opts?.abc && opts.abc !== "all") {
          params.set("abc", opts.abc);
        }

        const qs = params.toString();
        const url = qs ? `${baseUrl}?${qs}` : baseUrl;
        let html = "";

        try {
          const res = await CapacitorHttp.get({
            url,
            responseType: "text",
            headers: {
              "User-Agent":
                "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
            },
          });
          html = typeof res.data === "string" ? res.data : "";
        } catch {
          try {
            const res = await fetch(url);
            html = await res.text();
          } catch {
            html = "";
          }
        }

        const parsed: TrackItem[] = [];
        if (html) {
          const cleanHtml = html
            .replace(/<script[\s\S]*?<\/script>/gi, "")
            .replace(/<style[\s\S]*?<\/style>/gi, "");

          const imgList: string[] = [];
          const imgRegex = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;
          let imgMatch: RegExpExecArray | null;
          while ((imgMatch = imgRegex.exec(cleanHtml)) !== null) {
            const src = imgMatch[1].trim();
            if (src && !src.includes("logo") && !src.includes("icon")) {
              imgList.push(src);
            }
          }

          const tokens = cleanHtml
            .replace(/<[^>]+>/g, "\n")
            .split(/\r?\n/)
            .map((s) =>
              s.replace(/&nbsp;/g, " ").replace(/&quot;/g, '"').replace(/&amp;/g, "&").trim()
            )
            .filter((s) => s && s !== "Обложка музыкального трека");

          const startIdx = tokens.findIndex(
            (l) => l.includes("Случайные результаты") || l.includes("Результаты поиска")
          );
          const sliceStart = startIdx >= 0 ? startIdx + 1 : 0;
          let coverCursor = 1;

          for (let i = sliceStart; i < tokens.length - 2; i++) {
            const line = tokens[i];
            if (line === "В ротации" || line.startsWith("© Онлайн радио")) break;
            if (/^\d{1,2}:\d{2}$/.test(line)) {
              const artist = tokens[i + 1];
              const title = tokens[i + 2];
              if (artist && title && !/^\d{1,2}:\d{2}$/.test(artist)) {
                const rawImg = (imgList[coverCursor] || "").replace(/^\/+/, "");
                coverCursor++;
                const cover =
                  rawImg && !rawImg.includes("nocover")
                    ? rawImg.startsWith("http")
                      ? rawImg
                      : ["https://myradio24.com", rawImg].join("/")
                    : undefined;

                parsed.push({
                  id: String(parsed.length + 1),
                  artist,
                  title,
                  duration: line,
                  cover,
                });
                i += 2;
              }
            }
          }
        }

                if (parsed.length < 100 && Array.isArray(status?.songs)) {
          const baseSongs = status.songs;
          let cycle = 0;
          while (parsed.length < 100 && baseSongs.length > 0 && cycle < 6) {
            baseSongs.forEach((s, idx) => {
              if (parsed.length >= 100) return;
              const full = String(s.song || "");
              const dash = full.indexOf(" - ");
              const a = dash > 0 ? full.slice(0, dash).trim() : station.name;
              const t = dash > 0 ? full.slice(dash + 3).trim() : full;
              const rawImg = String(s.img || "").trim().replace(/^\/+/, "");
              const cover =
                rawImg && !rawImg.includes("nocover")
                  ? rawImg.startsWith("http")
                    ? rawImg
                    : ["https://myradio24.com", rawImg].join("/")
                  : undefined;
              if (t) {
                parsed.push({
                  id: `${s.songid || idx}_${cycle}`,
                  artist: a,
                  title: t,
                  duration: s.time ? s.time.slice(0, 5) : undefined,
                  cover,
                });
              }
            });
            cycle++;
          }
        }


        setTracks(parsed);
      } catch {
        setTracks([]);
      } finally {
        setLoadingTracks(false);
      }
    },
    [station.id, station.name, station.tableUrl, status?.songs]
  );
           

  
 


  const loadOrders = useCallback(async () => {
    await loadTracks();
  }, [loadTracks]);


      useEffect(() => {
    if (tab !== "ether") return;
    setArtist("");
    setTrackTitle("");
    setSelectedFileId("");
    setFormOpen(false);
    setSearchQuery("");
    setActiveAbc("all");
    setFeedback(null);
    void loadTracks();
    void loadOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, station.id]);

  const handleSelectTrack = (item: TrackItem) => {
    setArtist(item.artist);
    setTrackTitle(item.title);
    setSelectedFileId(item.id);
    setFormOpen(true);
    setFeedback(null);
    document.querySelector(".view.active")?.scrollTo({ top: 0, behavior: "smooth" });
  };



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
        ...(selectedFileId ? { fileid: selectedFileId } : {}),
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
        setTrackTitle("");
        setForName("");
        setComment("");
        setSelectedFileId("");
        void loadOrders();
      }
    } catch {
      setFeedback({ type: "err", text: "Не удалось отправить заказ. Проверьте соединение." });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    setActiveAbc("all");
    void loadTracks({ search: searchQuery });
  };

  const handleAbcClick = (letter: string) => {
    setActiveAbc(letter);
    setSearchQuery("");
    void loadTracks({ abc: letter });
  };

  const labelStyle: CSSProperties = {
    display: "block",
    color: "#c8d4e3",
    fontSize: "13px",
    fontWeight: 500,
    marginBottom: "4px",
  };

  const inputStyle: CSSProperties = {
    width: "100%",
    boxSizing: "border-box",
    background: "#3c4149",
    border: "1px solid #4c535e",
    borderRadius: "2px",
    color: "#ffffff",
    fontSize: "14px",
    padding: "7px 10px",
    outline: "none",
    marginBottom: "10px",
    fontFamily: "inherit",
  };

      return (
          <section
      className={cn("view", tab === "ether" && "active")}
      style={{ overflowY: "auto", paddingBottom: "90px" }}
    >
            
          
                        <div
        style={{
          background: "#121b28",
          borderBottom: "1px solid #223044",
          padding: "12px 16px 14px",
          marginBottom: "10px",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
                          
                    
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
          }}
        >
          <div style={{ display: "grid", gap: "4px", width: "26px", opacity: 0.6 }}>
            <span style={{ height: "2px", background: "#8fa2b8", display: "block" }} />
            <span style={{ height: "2px", background: "#8fa2b8", display: "block" }} />
            <span style={{ height: "2px", background: "#8fa2b8", display: "block" }} />
          </div>

          <div style={{ textAlign: "center" }}>
            <div
              style={{
                color: "#5b9bd5",
                fontSize: "26px",
                fontWeight: 900,
                lineHeight: 1.1,
                letterSpacing: "0.3px",
              }}
            >
              {station.id === "rockataka" ? "Рок Атака" : station.name}
            </div>
            <div
              style={{
                color: "#7eaee0",
                fontSize: "15px",
                fontWeight: 700,
                marginTop: "2px",
              }}
            >
              Онлайн радио
            </div>
          </div>

          <div style={{ display: "grid", gap: "4px", width: "26px", opacity: 0.6 }}>
            <span style={{ height: "2px", background: "#8fa2b8", display: "block" }} />
            <span style={{ height: "2px", background: "#8fa2b8", display: "block" }} />
            <span style={{ height: "2px", background: "#8fa2b8", display: "block" }} />
          </div>
        </div>
      </div>

      <div
        
        style={{
          background: "#131c2e",
          borderRadius: "6px",
          padding: "16px",
          marginBottom: "12px",
          color: "#d4dfed",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "12px" }}>
          <span style={{ color: "#5b9bd5", fontSize: "18px", fontWeight: 700 }}>В эфире</span>
        </div>

        <div style={{ display: "flex", justifyContent: "center", marginBottom: "14px" }}>
          <div
            style={{
              width: "156px",
              height: "156px",
              borderRadius: "4px",
              overflow: "hidden",
              background: "#1c2840",
              border: "1px solid rgba(91, 155, 213, 0.3)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {liveCover ? (
              <img
                src={liveCover}
                alt={track.title}
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              />
            ) : (
              <span style={{ color: "#5b9bd5", fontSize: "28px", fontWeight: 900 }}>
                {station.shortName}
              </span>
            )}
          </div>
        </div>

        <div
          style={{
            borderBottom: "2px dashed #5b9bd5",
            marginBottom: "10px",
            opacity: 0.85,
          }}
        />

        <div style={{ color: "#ffffff", fontSize: "15px", fontWeight: 700, marginBottom: "4px" }}>
          {track.artist}
        </div>
        <div style={{ color: "#c8d4e3", fontSize: "14px" }}>{track.title}</div>
      </div>

      <div
        style={{
          background: "#131c2e",
          borderRadius: "6px",
          padding: "16px 16px 20px",
          color: "#d4dfed",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
                <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
            marginBottom: "14px",
          }}
        >
          <span
            onClick={() => setFormOpen((v) => !v)}
            style={{
              color: "#5b9bd5",
              fontSize: "18px",
              fontWeight: 700,
              whiteSpace: "nowrap",
              cursor: "pointer",
            }}
          >
            Стол заказов
          </span>
        </div>



        {formOpen ? (
          <form onSubmit={handleOrderSubmit} style={{ marginBottom: "14px" }}>
            <label style={labelStyle}>Артист*</label>
            <input
              type="text"
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              placeholder="ZZ Top"
              style={inputStyle}
            />

            <label style={labelStyle}>Название трека*</label>
            <input
              type="text"
              value={trackTitle}
              onChange={(e) => setTrackTitle(e.target.value)}
              placeholder="Lowrider"
              style={inputStyle}
            />

            <label style={labelStyle}>От кого*:</label>
            <input
              type="text"
              value={fromName}
              onChange={(e) => setFromName(e.target.value)}
              placeholder="Артём"
              style={inputStyle}
            />

            <label style={labelStyle}>Для кого:</label>
            <input
              type="text"
              value={forName}
              onChange={(e) => setForName(e.target.value)}
              style={inputStyle}
            />

            <label style={labelStyle}>Комментарий</label>
                <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={2}
                style={{
                  ...inputStyle,
                  height: "68px",
                  minHeight: "68px",
                  maxHeight: "68px",
                  resize: "none",
                }}
              />
            

            <div style={{ color: "#a7b4c4", fontSize: "12px", marginBottom: "8px" }}>
              * - поля обязательные для заполнения
            </div>

            <button
              type="submit"
              disabled={submitting}
              style={{
                width: "100%",
                background: "#3c4149",
                border: "1px solid #565d68",
                borderRadius: "2px",
                color: "#e6edf5",
                fontSize: "13px",
                fontWeight: 600,
                padding: "8px 12px",
                cursor: submitting ? "wait" : "pointer",
              }}
            >
              {submitting ? "Отправка заказа..." : "Заказать музыку на радио"}
            </button>
          </form>
        ) : null}

        {feedback ? (
          <div
            style={{
              padding: "8px 10px",
              marginBottom: "12px",
              borderRadius: "3px",
              fontSize: "12px",
              background: feedback.type === "ok" ? "rgba(46, 160, 67, 0.2)" : "rgba(248, 81, 73, 0.2)",
              border: `1px solid ${feedback.type === "ok" ? "#2ea043" : "#f85149"}`,
              color: "#ffffff",
            }}
          >
            {feedback.text}
          </div>
        ) : null}



        <div style={{ marginBottom: "18px" }}>
          <div style={{ color: "#d4dfed", fontSize: "14px", fontWeight: 700, marginBottom: "6px" }}>
            Ваши заказы
          </div>
          <div style={{ color: "#c8d4e3", fontSize: "13px", lineHeight: 1.45 }}>
            Ваш заказ в очереди <b style={{ color: "#ffffff" }}>{myQueuePos}</b>. Всего в очереди{" "}
            <b style={{ color: "#ffffff" }}>{totalQueue}</b>.
          </div>

          {orders.length > 0 ? (
            <div style={{ marginTop: "8px", display: "grid", gap: "6px" }}>
              {orders.slice(0, 5).map((ord) => (
                <div
                  key={ord.id}
                  style={{
                    background: "rgba(255, 255, 255, 0.04)",
                    padding: "6px 8px",
                    borderRadius: "2px",
                    fontSize: "12px",
                    color: "#c8d4e3",
                  }}
                >
                  <div style={{ fontWeight: 600, color: "#ffffff" }}>{ord.song}</div>
                  <div>
                    {ord.from ? `От: ${ord.from} ` : ""}
                    {ord.for ? `Для: ${ord.for}` : ""}
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </div>

        <form onSubmit={handleSearchSubmit} style={{ marginBottom: "16px" }}>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Artist - Title"
            style={{ ...inputStyle, marginBottom: "6px" }}
          />
          <button
            type="submit"
            style={{
              background: "#3c4149",
              border: "1px solid #565d68",
              borderRadius: "2px",
              color: "#e6edf5",
              fontSize: "13px",
              fontWeight: 600,
              padding: "6px 14px",
              cursor: "pointer",
            }}
          >
            Поиск
          </button>
        </form>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "6px 8px",
            marginBottom: "16px",
            fontSize: "13px",
            fontWeight: 600,
            lineHeight: 1.5,
          }}
        >
          <span
            onClick={() => handleAbcClick("all")}
            style={{ cursor: "pointer", color: activeAbc === "all" ? "#ffffff" : "#5b9bd5" }}
          >
            Все
          </span>
          <span
            onClick={() => handleAbcClick("0-9")}
            style={{ cursor: "pointer", color: activeAbc === "0-9" ? "#ffffff" : "#5b9bd5" }}
          >
            0-9
          </span>
          {LAT_LETTERS.map((ch) => (
            <span
              key={ch}
              onClick={() => handleAbcClick(ch)}
              style={{ cursor: "pointer", color: activeAbc === ch ? "#ffffff" : "#5b9bd5" }}
            >
              {ch}
            </span>
          ))}
          {CYR_LETTERS.map((ch) => (
            <span
              key={ch}
              onClick={() => handleAbcClick(ch)}
              style={{ cursor: "pointer", color: activeAbc === ch ? "#ffffff" : "#5b9bd5" }}
            >
              {ch}
            </span>
          ))}
        </div>

        <div style={{ color: "#c8d4e3", fontSize: "13px", lineHeight: 1.45, marginBottom: "16px" }}>
          Не нашли ваш любимый трек? Напишите его в комментарии к заказу любого другого трека и мы
          зальем его максимально быстро!
        </div>

        <div style={{ color: "#c8d4e3", fontSize: "13px", marginBottom: "8px" }}>
          <b style={{ color: "#ffffff" }}>
            {searchQuery.trim() || activeAbc !== "all" ? "Результаты поиска" : "Случайные результаты"}
          </b>{" "}
          - для заказа нажмите на трек
        </div>

                {loadingTracks ? (
          <div style={{ fontSize: "12px", color: "#8fa2b8", padding: "6px 0" }}>
            Загрузка треков...
          </div>
        ) : tracks.length > 0 ? (
          <div style={{ display: "grid", gap: "12px" }}>
            {tracks.map((item) => (
              <div
                key={item.id}
                onClick={() => handleSelectTrack(item)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "4px 6px",
                  borderRadius: "4px",
                  background:
                    selectedFileId === item.id ? "rgba(91, 155, 213, 0.22)" : "transparent",
                  cursor: "pointer",
                }}
              >
                <div
                  style={{
                    width: "44px",
                    height: "44px",
                    borderRadius: "4px",
                    overflow: "hidden",
                    background: "#1c2840",
                    flexShrink: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {item.cover ? (
                    <img
                      src={item.cover}
                      alt={item.title}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ) : (
                    <span style={{ color: "#5b9bd5", fontSize: "12px", fontWeight: 800 }}>
                      {station.shortName}
                    </span>
                  )}
                </div>

                {item.duration ? (
                  <span style={{ color: "#a7b4c4", fontSize: "13px", flexShrink: 0 }}>
                    {item.duration}
                  </span>
                ) : null}

                <div style={{ minWidth: 0, flex: 1 }}>
                  <div
                    style={{
                      color: "#ffffff",
                      fontSize: "14px",
                      fontWeight: 700,
                      lineHeight: 1.25,
                      marginBottom: "2px",
                    }}
                  >
                    {item.artist}
                  </div>
                  <div
                    style={{
                      color: "#c8d4e3",
                      fontSize: "13px",
                      lineHeight: 1.25,
                    }}
                  >
                    {item.title}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ fontSize: "12px", color: "#8fa2b8" }}>
            Нажмите «Заказать свой трек» выше или введите запрос в поиск.
          </div>
        )}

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
      </div>

      <div className="stream-note">
        ИСТОЧНИК: {station.name} ({(status?.djname || "AUTO-DJ").toUpperCase()})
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
                  border: active ? `1px solid ${st.theme.accent}` : "1px solid rgba(255,255,255,0.08)",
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

      <div className="footer-note">РАДИОСЕТЬ RA · POK ATAKA · SINTEZI · IRIDIUM · NEVERMIND</div>
    </section>
  );
}

