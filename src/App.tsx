import { useEffect, useState } from "react";
import { RadioProvider, useRadio } from "./store";
import { BottomNav, MiniPlayer, TopBar } from "./components/chrome";
import { PlayerView } from "./components/player";
import { EtherView, InfoView } from "./components/views";
import logoPng from "./assets/logo.png";

function useIsWideOrLandscape() {
  const [isWide, setIsWide] = useState(() =>
    typeof window !== "undefined"
      ? window.innerWidth >= 1024 ||
        (window.innerWidth >= 560 && window.innerWidth > window.innerHeight)
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia(
      "(min-width: 1024px), (min-width: 560px) and (orientation: landscape)"
    );
    const onChange = () => setIsWide(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return isWide;
}

function Shell() {
  const { station } = useRadio();
  const isDesktop = useIsWideOrLandscape();

  return (
    <div
      className="page-bg"
      style={{
        background: station.theme.bgTint,
        transition: "background 0.45s ease",
      }}
    >
      <style>{`
        /* Перебиваем старые сине-розовые стили Night Drive */
        .hero::before,
        .hero::after,
        .hero-bg,
        .hero-img,
        .hero-shade {
          background: none !important;
          background-image: none !important;
        }
        .poster-overlay,
        .dock::before {
          display: none !important;
        }
        .deck-state.on {
          color: ${station.theme.accent} !important;
        }
        :root, .page-bg, .app-shell {
          --orange: ${station.theme.accent} !important;
          --amber: ${station.theme.accentAlt} !important;
          --cyan: ${station.theme.accent} !important;
          --accent: ${station.theme.accent} !important;
        }

        /* Иконка RA на строго чёрном фоне в левом верхнем углу (убираем белый фон с помощью blend-mode или overlay) */
        .topbar .mark {
          background-color: #07070a !important;
          background-image: linear-gradient(rgba(7,7,10,0.12), rgba(7,7,10,0.12)), url("${logoPng}") !important;
          background-size: 135% !important;
          background-position: center !important;
          background-repeat: no-repeat !important;
          border: 1px solid ${station.theme.accent} !important;
          box-shadow: 0 0 12px ${station.theme.glow}, inset 0 0 8px #000000 !important;
          color: transparent !important;
          font-size: 0 !important;
          overflow: hidden !important;
          filter: none !important;
        }
        .topbar .mark::before,
        .topbar .mark::after {
          display: none !important;
          content: none !important;
        }
        .topbar .mark img,
        .topbar .mark svg,
        .topbar .mark * {
          display: none !important;
        }

        /* Ровные 3 колонки в нижнем меню без пустоты справа */
        .bottom-nav {
          display: grid !important;
          grid-template-columns: repeat(3, 1fr) !important;
          width: 100% !important;
        }

        .bottom-nav .nav-item {
          width: 100% !important;
          justify-content: center !important;
        }

        .bottom-nav .nav-item.active {
          background: ${station.theme.badgeBg} !important;
          color: ${station.theme.accent} !important;
          border-top: 2px solid ${station.theme.accent} !important;
        }

        .bottom-nav .nav-item.active svg {
          color: ${station.theme.accent} !important;
          stroke: ${station.theme.accent} !important;
        }

        .vol-slider::-webkit-slider-runnable-track {
          background: linear-gradient(90deg, ${station.theme.accent} var(--vol, 85%), rgba(255,255,255,0.12) var(--vol, 85%)) !important;
        }

        /* Контрастная кнопка Play с белым значком */
        .play-btn {
          background: radial-gradient(circle at 30% 30%, #241926, #0d0a12) !important;
          border: 3px solid ${station.theme.accent} !important;
          box-shadow: 0 0 24px ${station.theme.glow}, inset 0 0 14px ${station.theme.glow} !important;
          color: #ffffff !important;
        }

        .play-btn svg {
          color: #ffffff !important;
          fill: #ffffff !important;
          filter: drop-shadow(0 0 6px ${station.theme.accent});
        }

        @media (min-width: 1024px), (min-width: 560px) and (orientation: landscape) {
          .app-shell.desktop-mode {
            max-width: 1380px !important;
            width: 100% !important;
            height: 100dvh !important;
            margin: 0 auto !important;
            display: flex !important;
            flex-direction: column !important;
            overflow: hidden !important;
            border-left: 1px solid ${station.theme.glow};
            border-right: 1px solid ${station.theme.glow};
          }

          .desktop-grid {
            display: grid !important;
            grid-template-columns: 1.05fr 1fr 1fr;
            gap: 14px;
            padding: 14px;
            flex: 1;
            min-height: 0;
            overflow: hidden;
          }

          .desktop-col {
            display: flex;
            flex-direction: column;
            gap: 10px;
            min-width: 0;
            min-height: 0;
            overflow-y: auto;
            padding-right: 2px;
            scrollbar-width: thin;
            scrollbar-color: ${station.theme.accent} transparent;
          }

          .desktop-col > * {
            display: flex !important;
            flex-direction: column !important;
            opacity: 1 !important;
            visibility: visible !important;
            position: static !important;
            transform: none !important;
            padding-bottom: 0 !important;
            min-width: 0 !important;
          }
        }

        @media (max-height: 550px) and (orientation: landscape) {
          .topbar {
            padding: 4px 10px !important;
          }
          .topbar .status-strip,
          .topbar .ticker,
          .topbar .brand-kicker {
            display: none !important;
          }
          .topbar-row {
            min-height: 32px !important;
            padding: 0 !important;
          }
          .topbar .mark {
            width: 28px !important;
            height: 28px !important;
            font-size: 13px !important;
          }
          .topbar .brand-name {
            font-size: 15px !important;
          }
          .desktop-grid {
            gap: 6px !important;
            padding: 6px !important;
          }
        }

        /* Показываем плейлист эфира, прибиваем нижнее меню и включаем внутренний скролл */
        .app-shell:not(.desktop-mode) .queue {
          display: flex !important;
          flex-direction: column !important;
        }
        .app-shell:not(.desktop-mode) {
          height: 100dvh !important;
          max-height: 100dvh !important;
          display: flex !important;
          flex-direction: column !important;
          overflow: hidden !important;
        }
        .app-shell:not(.desktop-mode) .views {
          flex: 1 1 0% !important;
          min-height: 0 !important;
          overflow: hidden !important;
        }
        .app-shell:not(.desktop-mode) .view.active {
          height: 100% !important;
          overflow-y: auto !important;
          -webkit-overflow-scrolling: touch !important;
          padding-bottom: 24px !important;
        }
      `}</style>

      <div className={`app-shell ${isDesktop ? "desktop-mode" : ""}`}>
        <TopBar />

        {isDesktop ? (
          <main className="desktop-grid">
            <section className="desktop-col">
              <PlayerView />
            </section>
            <section className="desktop-col">
              <EtherView />
            </section>
            <section className="desktop-col">
              <InfoView />
            </section>
          </main>
        ) : (
          <>
            <main className="views">
              <PlayerView />
              <EtherView />
              <InfoView />
            </main>

            <MiniPlayer />
            <BottomNav />
          </>
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <RadioProvider>
      <Shell />
    </RadioProvider>
  );
}
