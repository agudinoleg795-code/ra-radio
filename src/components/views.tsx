import React, { useMemo } from "react";

interface StationLike {
  id?: string;
  name?: string;
  tableUrl?: string;
  requestUrl?: string;
  url?: string;
  color?: string;
  accent?: string;
  description?: string;
}

interface ViewsProps {
  station?: StationLike;
  activeStation?: StationLike;
  currentStation?: StationLike;
  isOpen?: boolean;
  onClose?: () => void;
}

export const EtherView: React.FC<ViewsProps> = ({
  station,
  activeStation,
  currentStation,
}) => {
  const st = station || activeStation || currentStation || {};

  const tableUrl = useMemo(() => {
    const raw = st.tableUrl || st.requestUrl || "";
    if (raw && raw.includes("myradio24.com")) return raw;
    const id = (st.id || "").toLowerCase();
    if (id.includes("sintezi")) return "https://myradio24.com/ru/table/sintezi";
    if (id.includes("nevermind")) return "https://myradio24.com/ru/table/nevermind";
    if (id.includes("iridium")) return "https://myradio24.com/ru/table/iridium";
    return "https://myradio24.com/ru/table/rockataka";
  }, [st.id, st.tableUrl, st.requestUrl]);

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
          filter: "invert(0.94) hue-rotate(180deg) saturate(1.15) contrast(1.1)",
          backgroundColor: "#f8f8f5",
          overflow: "hidden",
        }}
      >
        <iframe
          key={tableUrl}
          src={tableUrl}
          title={`Стол заказов ${st.name || "Рок Атака"}`}
          style={{
            width: "136.05%",
            height: "136.05%",
            border: "none",
            transform: "scale(0.735)",
            transformOrigin: "0 0",
            display: "block",
            backgroundColor: "#ffffff",
          }}
          allow="autoplay; clipboard-write"
        />
      </div>
    </div>
  );
};

export const InfoView: React.FC<ViewsProps> = () => {
  return (
    <div
      style={{
        width: "100%",
        padding: "16px",
        backgroundColor: "#0c0c10",
        borderRadius: "14px",
        border: "1px solid rgba(255, 255, 255, 0.08)",
        color: "#e5e7eb",
        fontSize: "14px",
        lineHeight: 1.55,
      }}
    >
      <div
        style={{
          fontWeight: 700,
          fontSize: "16px",
          letterSpacing: "0.04em",
          color: "#ffffff",
          marginBottom: "8px",
          textTransform: "uppercase",
        }}
      >
        РАДИО АТАКА · ЕДИНАЯ СЕТЬ ЭФИРА
      </div>
      <p style={{ margin: "0 0 12px 0", color: "#9ca3af" }}>
        Круглосуточное онлайн-радио: флагманский канал «Рок Атака», а также станции
        Sintezi, Nevermind и Iridium в одном приложении с поддержкой стола заказов и
        фонового воспроизведения.
      </p>
      <div
        style={{
          padding: "10px 12px",
          borderRadius: "10px",
          backgroundColor: "rgba(220, 38, 38, 0.12)",
          border: "1px solid rgba(220, 38, 38, 0.3)",
          color: "#fca5a5",
          fontSize: "13px",
        }}
      >
        Официальный сайт: rock-ataka.ru · Эфир 24/7
      </div>
    </div>
  );
};

export default EtherView;
