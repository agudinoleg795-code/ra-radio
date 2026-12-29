import { Browser } from "@capacitor/browser";
import { CapacitorHttp } from "@capacitor/core";
import { FormEvent, useCallback, useEffect, useState } from "react";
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

interface TableTrack {
  id: string;
  artist: string;
  title: string;
  duration: string;
  cover: string;
}

const ABC_LETTERS = [
  "А", "Б", "В", "Г", "Д", "Е", "Ж", "З", "И", "К", "Л", "М", "Н", "О", "П", "Р", "С", "Т", "У", "Ф", "Х", "Ц", "Ч", "Ш", "Э", "Ю", "Я",
  "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z", "0-9",
];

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

function parseTableTracks(html: string): { tracks: TableTrack[]; closedMsg: string } {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const offEl = doc.querySelector("#my_table_off");
  const isOff = offEl && offEl.getAttribute("style")?.includes("display:none") === false;
  const closedMsg = isOff ? (offEl.textContent || "Сейчас заказы не принимаются").trim() : "";

  const tracks: TableTrack[] = [];
  const seen = new Set<string>();

  doc.querySelectorAll("[onclick]").forEach((el) => {
    const onclick = el.getAttribute("onclick") || "";
    const match = onclick.match(/table_order\(\s*['"]?(\d+)['"]?/i);
    if (!match) return;
    const id = match[1];
    if (seen.has(id)) return;
    seen.add(id);

    const artistEl = el.querySelector(".my_table_song_artist, b, strong");
    const titleEl = el.querySelector(".my_table_song_title");
    const lenEl = el.querySelector(".my_table_song_length");
    const imgEl = el.querySelector("img");

    let artist = (artistEl?.textContent || "").trim();
    let title = (titleEl?.textContent || "").trim();

    if (!artist && !title) {
      const rawText = (el.textContent || "").replace(/\s+/g, " ").trim();
      const parts = rawText.split(" - ");
      artist = (parts[0] || rawText).trim();
      title = parts.slice(1).join(" - ").trim();
    }

    const coverSrc = imgEl?.getAttribute("src") || "";
    const cover = coverSrc.startsWith("http")
      ? coverSrc
      : coverSrc.startsWith("/")
      ? `https://myradio24.com${coverSrc}`
      : "";

    if (artist || title) {
      tracks.push({
        id,
        artist,
        title,
        duration: (lenEl?.textContent || "").trim(),
        cover,
      });
    }
  });

  return { tracks, closedMsg };
}
export function EtherView() {
  const { tab, station } = useRadio();
  const [tracks, setTracks] = useState<TableTrack[]>([]);
  const [loading, setLoading] = useState(false);
  const [closedMsg, setClosedMsg] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeLetter, setActiveLetter] = useState("");

  const [selectedId, setSelectedId] = useState("");
  const [artist, setArtist] = useState("");
  const [song, setSong] = useState("");
  const [fromName, setFromName] = useState("");
  const [forName, setForName] = useState("");
  const [comment, setComment] = useState("");
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

    const loadTracks = useCallback(
    async (query = "", letter = "") => {
      setLoading(true);
      try {
        const body = new URLSearchParams();
        if (query) {
          body.set("act", "table_search");
          body.set("search", query);
        } else if (letter) {
          body.set("act", "table_abc");
          body.set("abc", letter);
        } else {
          body.set("act", "table_random");
        }

        const res = await CapacitorHttp.post({
          url: station.tableUrl,
          headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8" },
          data: body.toString(),
          responseType: "text",
        });

        const html = typeof res.data === "string" ? res.data : "";
        const parsed = parseTableTracks(html);
        setTracks(parsed.tracks);
        setClosedMsg(parsed.closedMsg);
      } catch {
        setClosedMsg("Не удалось загрузить базу треков. Проверьте интернет.");
      } finally {
        setLoading(false);
      }
    },
    [station.tableUrl]
  );


  useEffect(() => {
    if (tab !== "ether") return;
    setSelectedId("");
    setArtist("");
    setSong("");
    setNotice(null);
    setSearchQuery("");
    setActiveLetter("");
    void loadTracks();
  }, [tab, station.id, loadTracks]);

  const handleSelectTrack = (t: TableTrack) => {
    setSelectedId(t.id);
    setArtist(t.artist);
    setSong(t.title);
    setNotice({ ok: true, text: `Выбран трек: ${t.artist} — ${t.title}` });
  };

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    setActiveLetter("");
    void loadTracks(searchQuery.trim(), "");
  };

  const handleLetter = (letter: string) => {
    setSearchQuery("");
    setActiveLetter(letter);
    void loadTracks("", letter);
  };

  const handleSubmitOrder = async (e: FormEvent) => {
    e.preventDefault();
    if (!artist.trim() || !song.trim() || !fromName.trim()) {
      setNotice({ ok: false, text: "Заполните поля: Артист, Название и От кого." });
      return;
    }
    setSending(true);
    setNotice(null);
    try {
      const body = new URLSearchParams({
        act: "table_order",
        fileid: selectedId,
        artist: artist.trim(),
        song: song.trim(),
        from: fromName.trim(),
        for: forName.trim(),
        comment: comment.trim(),
      }).toString();

      const res = await CapacitorHttp.post({
        url: station.tableUrl,
        headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8" },
        data: body,
        responseType: "text",
      });
      const respHtml = typeof res.data === "string" ? res.data : "";
      const doc = new DOMParser().parseFromString(respHtml, "text/html");
      const msgText = (doc.body?.textContent || "").replace(/\s+/g, " ");

      if (msgText.includes("недавно") || msgText.includes("очереди") || msgText.includes("не принимаются")) {
        const errMatch = msgText.match(/(Этот трек уже[^.!]+[.!]|Сейчас заказы[^.!]+[.!]|Слишком много[^.!]+[.!])/i);
        setNotice({ ok: false, text: errMatch ? errMatch[1] : "Сервер отклонил заявку (трек недавно играл или очередь заполнена)." });
      } else {
        setNotice({ ok: true, text: "Ваш заказ принят и скоро будет выполнен!" });
        setSelectedId("");
        setArtist("");
        setSong("");
        setComment("");
      }
    } catch {
      setNotice({ ok: false, text: "Ошибка отправки заказа. Попробуйте ещё раз." });
    } finally {
      setSending(false);
    }
  };
    return (
    <section className={cn("view", tab === "ether" && "active")} style={{ paddingBottom: "84px" }}>
      <div className="panel" style={{ borderColor: station.theme.glow, boxShadow: `0 10px 30px ${station.theme.glow}` }}>
        <div style={{ marginBottom: "10px", paddingBottom: "8px", borderBottom: `1px solid ${station.theme.glow}` }}>
          <span style={{ color: station.theme.accent, fontSize: "15px", fontWeight: 800 }}>
            СТОЛ ЗАКАЗОВ · {station.name}
          </span>
        </div>

        {closedMsg && (
          <div style={{ padding: "10px", marginBottom: "10px", borderRadius: "8px", background: "rgba(248,81,73,0.16)", border: "1px solid #f85149", fontSize: "12px", color: "#fff" }}>
            {closedMsg}
          </div>
        )}

        <form onSubmit={handleSubmitOrder} style={{ display: "grid", gap: "8px", marginBottom: "14px" }}>
          <input type="text" placeholder="Артист *" value={artist} onChange={(e) => setArtist(e.target.value)} required
            style={{ width: "100%", padding: "10px", borderRadius: "8px", border: `1px solid ${station.theme.glow}`, background: "rgba(10,8,18,0.9)", color: "#fff", fontSize: "13px" }} />
          <input type="text" placeholder="Название трека *" value={song} onChange={(e) => setSong(e.target.value)} required
            style={{ width: "100%", padding: "10px", borderRadius: "8px", border: `1px solid ${station.theme.glow}`, background: "rgba(10,8,18,0.9)", color: "#fff", fontSize: "13px" }} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
            <input type="text" placeholder="От кого *" value={fromName} onChange={(e) => setFromName(e.target.value)} required
              style={{ width: "100%", padding: "10px", borderRadius: "8px", border: `1px solid ${station.theme.glow}`, background: "rgba(10,8,18,0.9)", color: "#fff", fontSize: "13px" }} />
            <input type="text" placeholder="Для кого" value={forName} onChange={(e) => setForName(e.target.value)}
              style={{ width: "100%", padding: "10px", borderRadius: "8px", border: `1px solid ${station.theme.glow}`, background: "rgba(10,8,18,0.9)", color: "#fff", fontSize: "13px" }} />
          </div>
          <textarea rows={2} placeholder="Комментарий" value={comment} onChange={(e) => setComment(e.target.value)}
            style={{ width: "100%", padding: "10px", borderRadius: "8px", border: `1px solid ${station.theme.glow}`, background: "rgba(10,8,18,0.9)", color: "#fff", fontSize: "13px", resize: "none" }} />

          {notice && (
            <div style={{ padding: "8px 10px", borderRadius: "8px", fontSize: "12px", fontWeight: 700, color: "#fff",
              background: notice.ok ? "rgba(46,160,67,0.22)" : "rgba(248,81,73,0.22)",
              border: `1px solid ${notice.ok ? "#2ea043" : "#f85149"}` }}>
              {notice.text}
            </div>
          )}

          <button type="submit" disabled={sending}
            style={{ width: "100%", padding: "11px", borderRadius: "8px", border: "none", background: station.theme.accent, color: "#fff", fontWeight: 800, fontSize: "13px", cursor: "pointer" }}>
            {sending ? "ОТПРАВКА..." : "ЗАКАЗАТЬ МУЗЫКУ НА РАДИО"}
          </button>
        </form>
        <form onSubmit={handleSearch} style={{ display: "flex", gap: "6px", marginBottom: "10px" }}>
          <input type="text" placeholder="Поиск: Artist - Title" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
            style={{ flex: 1, minWidth: 0, padding: "9px 10px", borderRadius: "8px", border: `1px solid ${station.theme.glow}`, background: "rgba(10,8,18,0.9)", color: "#fff", fontSize: "13px" }} />
          <button type="submit"
            style={{ padding: "0 14px", borderRadius: "8px", border: `1px solid ${station.theme.accent}`, background: station.theme.badgeBg, color: "#fff", fontWeight: 800, fontSize: "12px", cursor: "pointer" }}>
            ПОИСК
          </button>
        </form>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "4px", marginBottom: "12px" }}>
          {ABC_LETTERS.map((l) => (
            <button key={l} type="button" onClick={() => handleLetter(l)}
              style={{ padding: "4px 6px", borderRadius: "5px", border: activeLetter === l ? `1px solid ${station.theme.accent}` : "1px solid rgba(255,255,255,0.1)",
                background: activeLetter === l ? station.theme.accent : "rgba(255,255,255,0.04)", color: "#fff", fontSize: "11px", fontWeight: 700, cursor: "pointer" }}>
              {l}
            </button>
          ))}
        </div>

        <div style={{ fontSize: "12px", fontWeight: 800, color: "rgba(255,255,255,0.7)", marginBottom: "8px" }}>
          {loading ? "ЗАГРУЗКА БАЗЫ ТРЕКОВ..." : "БАЗА ТРЕКОВ · НАЖМИТЕ ДЛЯ ВЫБОРА:"}
        </div>

        <div style={{ display: "grid", gap: "6px" }}>
          {!loading && tracks.length === 0 && (
            <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.55)", padding: "8px 0" }}>
              Список пуст или введите запрос в поиск выше.
            </div>
          )}
          {tracks.map((t) => (
            <div key={t.id} onClick={() => handleSelectTrack(t)}
              style={{ display: "flex", alignItems: "center", gap: "10px", padding: "8px", borderRadius: "8px", cursor: "pointer",
                background: selectedId === t.id ? station.theme.badgeBg : "rgba(255,255,255,0.03)",
                border: selectedId === t.id ? `1px solid ${station.theme.accent}` : "1px solid rgba(255,255,255,0.06)" }}>
              {t.cover ? (
                <img src={t.cover} alt="" style={{ width: "40px", height: "40px", borderRadius: "6px", objectFit: "cover", flexShrink: 0 }} />
              ) : null}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: "13px", fontWeight: 800, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t.artist}</div>
                <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.72)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t.title}</div>
              </div>
              {t.duration && <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.5)", flexShrink: 0 }}>{t.duration}</span>}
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
