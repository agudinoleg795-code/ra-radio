import React, { useState, useEffect } from "react";
import { CHANNELS, ChannelId } from "../data/radio";

interface EtherViewProps {
  activeChannel: ChannelId;
  onSelectChannel: (id: ChannelId) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  volume: number;
  onVolumeChange: (v: number) => void;
  quality: "high" | "low";
  onQualityChange: (q: "high" | "low") => void;
  sleepTimer: number | null;
  onSleepTimerChange: (m: number | null) => void;
}

const CHANNEL_ORDER: ChannelId[] = ["ataka", "sintezi", "nevermind", "iridium"];

const STREAM_URLS: Record<ChannelId, string> = {
  ataka: "https://myradio24.com/ru/table/54549",
  sintezi: "https://myradio24.com/ru/table/54549",
  nevermind: "https://myradio24.com/ru/table/54549",
  iridium: "https://myradio24.com/ru/table/54549",
};

export const EtherView: React.FC<EtherViewProps> = ({ activeChannel }) => {
  const channel = CHANNELS[activeChannel] || CHANNELS.ataka;
  const tableUrl = STREAM_URLS[activeChannel] || "https://myradio24.com/ru/table/54549";

  return (
    <div className="flex flex-col w-full h-full bg-[#07070a] text-white select-none overflow-hidden">
      <div className="px-4 pt-2 pb-2 flex items-center justify-between border-b border-white/10">
        <div>
          <div className="text-[11px] uppercase tracking-widest text-red-500 font-semibold">
            Стол заказов · {channel.name}
          </div>
          <div className="text-xs text-zinc-400">
            Выберите трек из базы эфира
          </div>
        </div>
        <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-red-600/20 text-red-400 border border-red-500/30">
          ONLINE
        </span>
      </div>

      <div
        className="relative w-full overflow-hidden bg-[#07070a]"
        style={{
          height: "calc(100vh - 235px)",
          colorScheme: "dark",
        }}
      >
        <div
          className="w-full h-full overflow-hidden"
          style={{
            filter: "invert(0.93) hue-rotate(180deg) contrast(1.08) brightness(0.92)",
          }}
        >
          <iframe
            key={activeChannel}
            src={tableUrl}
            title={`Стол заказов ${channel.name}`}
            className="border-0 bg-white"
            style={{
              width: "136.05%",
              height: "136.05%",
              transform: "scale(0.735)",
              transformOrigin: "top left",
              colorScheme: "light",
            }}
            allow="autoplay; clipboard-write"
          />
        </div>
      </div>
    </div>
  );
};

export const InfoView: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: "Радио Атака",
        text: "Слушай Радио Атака — Русский и зарубежный рок 24/7!",
        url: "https://rock-ataka.ru",
      }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText("https://rock-ataka.ru");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex flex-col w-full h-full overflow-y-auto px-4 pt-3 pb-28 bg-[#07070a] text-white space-y-4">
      <div className="p-4 rounded-2xl bg-gradient-to-br from-zinc-900/90 to-black border border-red-500/25 shadow-lg">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-12 h-12 rounded-xl bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-500 font-black text-lg">
            RA
          </div>
          <div>
            <h2 className="text-base font-bold tracking-wide uppercase">Радио Атака</h2>
            <p className="text-xs text-zinc-400">Флагман рок-эфира · 24/7</p>
          </div>
        </div>
        <p className="text-xs text-zinc-300 leading-relaxed">
          Круглосуточная онлайн-радиостанция: русский и зарубежный рок, свежие релизы независимых команд, живые подборки и стол заказов в реальном времени.
        </p>
      </div>

      <div className="p-4 rounded-2xl bg-zinc-900/60 border border-white/10 space-y-2.5">
        <div className="text-xs font-bold uppercase tracking-wider text-red-400">
          Каналы сети RA
        </div>
        <div className="grid grid-cols-1 gap-2">
          {CHANNEL_ORDER.map((id) => {
            const ch = CHANNELS[id];
            if (!ch) return null;
            return (
              <div
                key={id}
                className="flex items-center justify-between p-2.5 rounded-xl bg-black/50 border border-white/5"
              >
                <div>
                  <div className="text-xs font-semibold text-white">{ch.name}</div>
                  <div className="text-[11px] text-zinc-400">{ch.genre || "Рок / Альтернатива 24/7"}</div>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded bg-red-500/15 text-red-400 border border-red-500/20">
                  24/7
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-zinc-900/60 border border-white/10 space-y-3">
        <div className="text-xs font-bold uppercase tracking-wider text-zinc-300">
          Официальный сайт и связь
        </div>
        <a
          href="https://rock-ataka.ru"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between p-3 rounded-xl bg-red-600/15 border border-red-500/30 text-xs font-semibold text-red-300 active:scale-[0.99] transition"
        >
          <span>rock-ataka.ru</span>
          <span>Открыть сайт →</span>
        </a>
        <button
          onClick={handleShare}
          className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-zinc-200 transition"
        >
          {copied ? "Ссылка скопирована!" : "Поделиться приложением"}
        </button>
      </div>
    </div>
  );
};

export default EtherView;
