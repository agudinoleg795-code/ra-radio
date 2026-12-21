import { useEffect, useState } from "react";
import { RadioProvider, useRadio } from "./store";
import { BottomNav, MiniPlayer, TopBar } from "./components/chrome";
import { PlayerView } from "./components/player";
import { EtherView, InfoView } from "./components/views";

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
