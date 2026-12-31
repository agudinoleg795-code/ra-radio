import React, { useMemo } from "react";

interface StationLike {
  id?: string;
  name?: string;
  requestUrl?: string;
  tableUrl?: string;
  streamUrl?: string;
  description?: string;
}

interface EtherViewProps {
  station?: StationLike;
  currentStation?: StationLike;
}

export const EtherView: React.FC<EtherViewProps> = ({ station, currentStation }) => {
  const activeStation = station || currentStation || {};

  const targetUrl = useMemo(() => {
    const raw = activeStation.requestUrl || activeStation.tableUrl || "";
    if (raw && raw.startsWith("http")) {
      return raw;
    }
    return "https://myradio24.com/ru/table/rockataka";
  }, [activeStation]);

  return (
    <div
      style={{
        width: "100%",
        height: "calc(100vh - 235px)",
        backgroundColor: "#07070a",
        overflow: "hidden",
        position: "relative",
        borderRadius: "14px",
        border: "1px solid rgba(255, 255, 255, 0.08)",
      }}
    >
      <div
        style={{
          width: "136.05%",
          height: "136.05%",
          transform: "scale(0.735)",
          transformOrigin: "top left",
          backgroundColor: "#07070a",
          filter: "invert(0.93) hue-rotate(180deg) contrast(1.12) saturate(1.15)",
        }}
      >
        <iframe
          src={targetUrl}
          title="Стол заказов"
          style={{
            width: "100%",
            height: "100%",
            border: "none",
            display: "block",
            backgroundColor: "#ffffff",
            colorScheme: "light",
          }}
          allow="autoplay; clipboard-write"
        />
      </div>
    </div>
  );
};

export const InfoView: React.FC<{ station?: StationLike }> = () => {
  return (
    <div
      style={{
        padding: "16px",
        color: "#e5e7eb",
        backgroundColor: "#0c0c12",
        borderRadius: "16px",
        border: "1px solid rgba(255, 255, 255, 0.08)",
        lineHeight: 1.55,
      }}
    >
      <h2
        style={{
          fontSize: "18px",
          fontWeight: 700,
          color: "#ffffff",
          marginBottom: "10px",
          letterSpacing: "0.02em",
        }}
      >
        РАДИО АТАКА · ЕДИНАЯ СЕТЬ ЭФИРА
      </h2>
      <p style={{ fontSize: "14px", color: "#9ca3af", marginBottom: "12px" }}>
        Круглосуточное онлайн-радио: флагманский канал «Рок Атака», а также станции Sintezi,
        Nevermind и Iridium в одном приложении с поддержкой стола заказов и фонового воспроизведения.
      </p>
      <div
        style={{
          padding: "12px",
          borderRadius: "12px",
          backgroundColor: "rgba(239, 68, 68, 0.08)",
          border: "1px solid rgba(239, 68, 68, 0.25)",
          fontSize: "13px",
          color: "#fca5a5",
        }}
      >
        Официальный сайт: rock-ataka.ru · Эфир 24/7
      </div>
    </div>
  );
};

export default EtherView;
