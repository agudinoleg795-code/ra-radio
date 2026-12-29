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

interface BaseTrack {
  id: string;
  title: string;
}

const UA_HEADER =
  "Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36";

function parseTracksFromHtml(html: string): BaseTrack[] {
  const result: BaseTrack[] = [];
  const seen = new Set<string>();
  try {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const candidates = doc.querySelectorAll(
      "[onclick], a[href*='order'], a[href*='zakaz'], tr[data-id], div[data-id]"
    );

    candidates.forEach((el) => {
      const onclick = el.getAttribute("onclick") || "";
      const href = el.getAttribute("href") || "";
      const dataId = el.getAttribute("data-id") || "";

      let id = dataId;
      if (!id) {
        const m =
          onclick.match(/(?:order|zakaz|song|select|track)[^(]*\(\s*['"]?(\d+)['"]?/i) ||
          href.match(/(?:id|songid|order)=(\d+)/i);
        if (m) id = m[1];
      }

      const rawText = (el.textContent || "").replace(/\s+/g, " ").trim();
      if (id && rawText.length >= 3 && rawText.length <= 140 && !seen.has(id)) {
        if (!/^(заказать|поиск|все|вперед|назад|\d+)$/i.test(rawText)) {
          seen.add(id);
          result.push({ id, title: rawText });
        }
      }
    });
  } catch {
    /* ignore */
  }
  return result.slice(0, 40);
}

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

  const [searchQuery, setSearchQuery] = useState("");
  const [baseTracks, setBaseTracks] = useState<BaseTrack[]>([]);
  const [loadingTracks, setLoadingTracks] = useState(false);
  const [selectedTrackId, setSelectedTrackId] = useState<string>("");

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
  const fetchTableData = useCallback(
    async (query = "") => {
      setLoadingTracks(true);
      try {
        const cleanQuery = query.trim();
        const url = cleanQuery
          ? `${tableEndpoint}?search=${encodeURIComponent(cleanQuery)}&_=${Date.now()}`
          : `${tableEndpoint}?_=${Date.now()}`;

        const res = await CapacitorHttp.get({
          url,
          responseType: "text",
          headers: { "User-Agent": UA_HEADER },
        });

        const html = typeof res.data === "string" ? res.data : "";
        const queueMatch =
          html.match(/Всего в очереди\s*<[^>]*>(\d+)/i) ||
          html.match(/в очереди[^0-9]*(\d+)/i);
        if (queueMatch) {
          setTotalQueue(Number(queueMatch[1]) || 0);
        }

        const parsed = parseTracksFromHtml(html);
        setBaseTracks(parsed);
      } catch {
        /* ignore */
      } finally {
        setLoadingTracks(false);
      }
    },
    [tableEndpoint]
  );

  useEffect(() => {
    if (tab !== "ether") return;
    setArtist("");
    setTrackTitle("");
    setSelectedTrackId("");
    setSearchQuery("");
    setFeedback(null);
    void fetchTableData("");
  }, [tab, station.id, fetchTableData]);

  const handleSelectBaseTrack = (item: BaseTrack) => {
    setSelectedTrackId(item.id);
    const sepIndex = item.title.indexOf(" - ");
    if (sepIndex !== -1) {
      setArtist(item.title.slice(0, sepIndex).trim());
      setTrackTitle(item.title.slice(sepIndex + 3).trim());
    } else {
      setArtist(station.name);
      setTrackTitle(item.title);
    }
    setFeedback(null);
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    void fetchTableData(searchQuery);
  };

  const handleOrderSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!artist.trim() || !trackTitle.trim() || !fromName.trim()) {
      setFeedback({
        type: "err",
        text: "Выберите трек из базы или заполните поля: Артист, Название трека и От кого.",
      });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      const paramsObj: Record<string, string> = {
        cad: "table_order",
        songartist: artist.trim(),
        songname: trackTitle.trim(),
        from: fromName.trim(),
        for: forName.trim(),
        comment: comment.trim(),
      };

      if (selectedTrackId) {
        paramsObj.id = selectedTrackId;
        paramsObj.songid = selectedTrackId;
      }

      const payload = new URLSearchParams(paramsObj);

      let resultText = "";
      try {
        const res = await CapacitorHttp.post({
          url: tableEndpoint,
          headers: {
            "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
            "User-Agent": UA_HEADER,
          },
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
        setFeedback({
          type: "err",
          text: "Сейчас заказы на станции временно не принимаются.",
        });
      } else {
        setFeedback({ type: "ok", text: "Ваш заказ принят и отправлен в очередь эфира!" });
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
        setSelectedTrackId("");
        setForName("");
        setComment("");
        void fetchTableData(searchQuery);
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
          <span
            style={{
              color: "rgba(255,255,255,0.72)",
              fontSize: "12px",
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
          >
            В очереди: <b style={{ color: "#ffffff" }}>{totalQueue}</b>
          </span>
        </div>

        <div
          style={{
            background: "rgba(255,255,255,0.03)",
            border: `1px solid ${station.theme.glow}`,
            borderRadius: "10px",
            padding: "12px",
            marginBottom: "16px",
          }}
        >
          <div style={{ color: "#ffffff", fontSize: "12px", fontWeight: 800, marginBottom: "8px" }}>
            ВЫБЕРИТЕ ТРЕК ИЗ БАЗЫ РАДИО
          </div>

          <form onSubmit={handleSearchSubmit} style={{ display: "flex", gap: "8px", marginBottom: "10px" }}>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Поиск артиста или песни..."
              style={{ ...inputStyle, marginBottom: 0, flex: 1, padding: "9px 11px", fontSize: "13px" }}
            />
            <button
              type="submit"
              style={{
                background: station.theme.accent,
                border: "none",
                borderRadius: "8px",
                color: "#ffffff",
                fontWeight: 800,
                fontSize: "12px",
                padding: "0 14px",
                cursor: "pointer",
                flexShrink: 0,
              }}
            >
              НАЙТИ
            </button>
          </form>

          {loadingTracks ? (
            <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.6)", padding: "6px 0" }}>
              Загрузка треков из базы...
            </div>
          ) : baseTracks.length > 0 ? (
            <div
              style={{
                maxHeight: "165px",
                overflowY: "auto",
                display: "grid",
                gap: "6px",
                paddingRight: "2px",
              }}
            >
              {baseTracks.map((tr) => {
                const isSelected = selectedTrackId === tr.id;
                return (
                  <button
                    key={tr.id}
                    type="button"
                    onClick={() => handleSelectBaseTrack(tr)}
                    style={{
                      textAlign: "left",
                      background: isSelected ? station.theme.badgeBg : "rgba(10, 8, 18, 0.65)",
                      border: isSelected
                        ? `1px solid ${station.theme.accent}`
                        : "1px solid rgba(255,255,255,0.08)",
                      borderRadius: "7px",
                      padding: "8px 10px",
                      color: "#ffffff",
                      fontSize: "12px",
                      fontWeight: isSelected ? 700 : 500,
                      cursor: "pointer",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {tr.title}
                    </span>
                    <span style={{ color: station.theme.accent, fontSize: "11px", fontWeight: 800, flexShrink: 0 }}>
                      {isSelected ? "ВЫБРАНО" : "ВЫБРАТЬ"}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.55)" }}>
              Введите название в поиск или заполните поля ниже вручную.
            </div>
          )}
        </div>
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
