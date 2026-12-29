import { Browser } from "@capacitor/browser";
import { useMemo } from "react";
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

  const table2SrcDoc = useMemo(() => {
    const accent = station.theme.accent;
    const glow = station.theme.glow;
    const radioSlug = station.id;

    return `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<style>
  * { box-sizing: border-box; max-width: 100%; }
  html, body {
    margin: 0;
    padding: 6px;
    background: transparent;
    color: #f3f3f7;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    font-size: 13px;
    overflow-x: hidden;
  }
  h1 { display: none; }
  #my_table_off {
    padding: 12px;
    border-radius: 8px;
    background: rgba(248, 81, 73, 0.16);
    border: 1px solid #f85149;
    color: #ffffff;
    margin-bottom: 10px;
  }
  #my_table_form div { margin-bottom: 8px; font-weight: 700; font-size: 12px; color: rgba(255,255,255,0.85); }
  input[type="text"], textarea {
    width: 100% !important;
    margin-top: 4px;
    padding: 10px 11px;
    border-radius: 8px;
    border: 1px solid ${glow};
    background: rgba(10, 8, 18, 0.9);
    color: #ffffff;
    font-size: 14px;
    outline: none;
  }
  input[type="text"]:focus, textarea:focus { border-color: ${accent}; }
  button {
    width: 100%;
    padding: 11px;
    margin-top: 6px;
    border-radius: 8px;
    border: 1px solid ${accent};
    background: ${accent};
    color: #ffffff;
    font-weight: 800;
    font-size: 13px;
    text-transform: uppercase;
    cursor: pointer;
  }
  #my_table_search_form { display: flex; gap: 6px; margin-top: 8px; }
  #my_table_search_form input { flex: 1; margin-top: 0; }
  #my_table_search_form button { width: auto; padding: 0 14px; margin-top: 0; }
  #my_table_abc { line-height: 1.9; word-break: break-word; }
  #my_table_abc a {
    color: ${accent};
    text-decoration: none;
    font-weight: 700;
    padding: 2px 5px;
    display: inline-block;
  }
  .my_table_song {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 7px 6px;
    border-radius: 8px;
    border-bottom: 1px solid rgba(255,255,255,0.08);
    cursor: pointer;
  }
  .my_table_song:hover, .my_table_song:active { background: rgba(255,255,255,0.08); }
  .my_table_song_length { font-size: 11px; color: rgba(255,255,255,0.55); flex-shrink: 0; }
  .my_table_song_artist { color: #ffffff; font-size: 13px; }
  .my_table_song_title { color: rgba(255,255,255,0.75); font-size: 12px; }
  .my_table_order { border-bottom: 1px solid rgba(255,255,255,0.1); }
  p { color: rgba(255,255,255,0.65); font-size: 12px; line-height: 1.4; }
</style>
</head>
<body>
<div id=my_table_off style='display:none; text-align:center;'>Сейчас заказы не принимаются, попробуйте позже.</div>

<form id=my_table_form action='' method=post accept-charset="UTF-8" style="display:none;">
  <input type=hidden name=act value='table_order'>
  <input type=hidden id=my_table_fileid name=fileid>
  <div>
    <div>Артист*<br><input type=text id=my_table_artist maxlength=50 required value=''></div>
    <div>Название трека*<br><input type=text id=my_table_song maxlength=50 required value=''></div>
    <div>От кого*:<br><input type=text id=my_table_from maxlength=30 required value=''></div>
    <div>Для кого:<br><input type=text id=my_table_for maxlength=30 value=''></div>
  </div>
  Комментарий<br>
  <textarea id=my_table_comment rows=2 maxlength=500></textarea><br>
  * - поля обязательные для заполнения<br>
  <button>Заказать музыку на радио</button>
</form>

<b>Ваши заказы</b><br>
Ваш заказ в очереди <b class=my_table_waiting>0</b>. Всего в очереди <b class=my_table_turn>0</b>.<br>

<div id='my_table_order_html' style='display:none;'>
  <div class='my_table_order' style='display: flex; align-items: center; gap: 12px; padding:8px 0;'>
    <div class='my_table_order_statushtml'></div>
    <div style='flex:1;'>
      <b class='my_table_order_song'></b><br>
      От: <span class='my_table_order_from'></span> &nbsp;
      Для: <span class='my_table_order_for'></span><br>
      <div class='my_table_order_comment'></div>
    </div>
  </div>
</div>

<div id=my_table_orders></div><br>

<form id=my_table_search_form action='' method=post onsubmit='return $.table_search(this.search.value);' style='display:none;'>
  <input id=my_table_search_input type=text name=search placeholder='Artist - Title' value=''>
  <button>Поиск</button>
</form><br>
<div id=my_table_abc></div><br>

<p>Не нашли ваш любимый трек? Напишите его в комментарии к заказу любого другого трека и мы зальем его максимально быстро!</p>

<div id=my_table_random style='display:none;'><b>Случайные результаты</b> - для заказа нажмите на трек</div>
<div id=my_table_search style='display:none;'><b>Результаты поиска</b> - для заказа нажмите на трек</div><br>

<div id='my_table_song_html' style='display:none;'>
  <div class='my_table_song'>
    <img class='my_table_song_cover' width=45 height=45 style='border-radius:6px; object-fit:cover;' alt="Обложка">
    <div class='my_table_song_length'></div>
    <div style='flex:1; min-width:0;'>
      <b class='my_table_song_artist'></b>
      <div class='my_table_song_title'></div>
    </div>
  </div>
</div>

<div id=my_table_songs></div><br>
<div id=my_table_cover style='display:none;'></div>
<script src="${"https://code.jquery.com" + "/jquery-3.7.1.min.js"}"></script>
<script src="${"https://" + "myradio24.com" + "/player/player.js?v3.31"}" data-radio="${radioSlug}" data-vm="1" data-lang="ru"></script>

</body>
</html>`;
    
  }, [station.id, station.theme.accent, station.theme.glow]);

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

        <iframe
          key={station.id}
          srcDoc={table2SrcDoc}
          title={`Стол заказов ${station.name}`}
          style={{
            width: "100%",
            flex: 1,
            minHeight: "440px",
            border: "none",
            background: "transparent",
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
