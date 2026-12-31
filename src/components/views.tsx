import React, { useState, useEffect } from "react";
import { STATIONS } from "../data/radio";

interface EtherViewProps {
  station?: any;
  activeStation?: any;
}

export const EtherView: React.FC<EtherViewProps> = ({ station, activeStation }) => {
  const current = station || activeStation || STATIONS[0];
  const tableUrl =
    current?.tableUrl ||
    current?.requestUrl ||
    (current?.id ? `https://myradio24.com/ru/table/${current.id}` : "https://myradio24.com/ru/table/rockataka");

  const [iframeKey, setIframeKey] = useState(0);

  useEffect(() => {
    setIframeKey((k) => k + 1);
  }, [tableUrl]);

  return (
    <div
      style={{
        width: "100%",
        height: "calc(100vh - 235px)",
        backgroundColor: "#07070a",
        overflow: "hidden",
        position: "relative",
        borderRadius: "12px",
        border: "1px solid rgba(255, 255, 255, 0.08)",
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          overflow: "hidden",
          position: "relative",
          filter: "invert(0.94) hue-rotate(180deg) contrast(1.12) saturate(1.1)",
          backgroundColor: "#f8f8f5",
        }}
      >
        <iframe
          key={iframeKey}
          src={tableUrl}
          title="Стол заказов"
          style={{
            width: "136.05%",
            height: "136.05%",
            border: "none",
            transform: "scale(0.735)",
            transformOrigin: "top left",
            display: "block",
            backgroundColor: "#ffffff",
          }}
          allow="autoplay; clipboard-write"
        />
      </div>
    </div>
  );
};

export const InfoView: React.FC = () => {
  return (
    <div
      style={{
        padding: "20px 16px 110px",
        color: "#e5e7eb",
        fontFamily: "system-ui, -apple-system, sans-serif",
        lineHeight: 1.6,
      }}
    >
      <div
        style={{
          background: "linear-gradient(145deg, rgba(220,38,38,0.14), rgba(10,10,14,0.95))",
          border: "1px solid rgba(220,38,38,0.35)",
          borderRadius: "16px",
          padding: "20px",
          marginBottom: "16px",
        }}
      >
        <div
          style={{
            fontSize: "11px",
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "#ef4444",
            fontWeight: 700,
            marginBottom: "6px",
          }}
        >
          О РАДИОСТАНЦИИ
        </div>
        <h2
          style={{
            margin: "0 0 10px",
            fontSize: "22px",
            fontWeight: 800,
            color: "#ffffff",
            letterSpacing: "0.02em",
          }}
        >
          РАДИО АТАКА
        </h2>
        <p style={{ margin: 0, fontSize: "14px", color: "#d1d5db" }}>
          Круглосуточный рок-эфир без компромиссов: отечественный и зарубежный рок, свежие релизы,
          культовые хиты и прямой интерактив со слушателями через стол заказов.
        </p>
      </div>

      <div
        style={{
          backgroundColor: "rgba(255,255,255,0.03)",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: "14px",
          padding: "16px",
          marginBottom: "14px",
        }}
      >
        <div style={{ fontSize: "13px", fontWeight: 700, color: "#ffffff", marginBottom: "8px" }}>
          Каналы вещания в одном приложении
        </div>
        <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "13px", color: "#9ca3af" }}>
          <li style={{ marginBottom: "4px" }}>
            <strong style={{ color: "#f3f4f6" }}>Рок Атака</strong> — флагманский рок-эфир 24/7
          </li>
          <li style={{ marginBottom: "4px" }}>
            <strong style={{ color: "#f3f4f6" }}>Radio Sintezi</strong> — электроника и современное звучание
          </li>
          <li style={{ marginBottom: "4px" }}>
            <strong style={{ color: "#f3f4f6" }}>Radio Nevermind</strong> — альтернатива и гранж
          </li>
          <li>
            <strong style={{ color: "#f3f4f6" }}>Radio Iridium</strong> — тяжёлый звук и энергия эфира
          </li>
        </ul>
      </div>

      <div
        style={{
          backgroundColor: "rgba(255,255,255,0.03)",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: "14px",
          padding: "16px",
          fontSize: "13px",
          color: "#9ca3af",
        }}
      >
        <div style={{ fontWeight: 700, color: "#ffffff", marginBottom: "6px" }}>
          Официальный сайт и эфир
        </div>
        <div>Сайт: rock-ataka.ru</div>
        <div>Формат вещания: MP3 Stereo 128 / 96 kbps • 24/7</div>
      </div>
    </div>
  );
};
