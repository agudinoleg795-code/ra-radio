import React from "react";

export interface StationLike {
  id: string;
  name?: string;
  title?: string;
  orderUrl?: string;
  tableUrl?: string;
  url?: string;
}

interface ViewProps {
  station?: StationLike | null;
  activeStation?: StationLike | null;
  currentStation?: StationLike | null;
}

const DEFAULT_TABLES: Record<string, string> = {
  rockataka: "https://myradio24.com/ru/table/rockataka",
  ataka: "https://myradio24.com/ru/table/rockataka",
  sintezi: "https://myradio24.com/ru/table/sintezi",
  nevermind: "https://myradio24.com/ru/table/nevermind",
  iridium: "https://myradio24.com/ru/table/iridium",
};

function resolveOrderUrl(st?: StationLike | null): string {
  if (!st) return DEFAULT_TABLES.rockataka;
  if (st.orderUrl && st.orderUrl.startsWith("http")) return st.orderUrl;
  if (st.tableUrl && st.tableUrl.startsWith("http")) return st.tableUrl;
  const key = (st.id || "").toLowerCase().trim();
  return DEFAULT_TABLES[key] || DEFAULT_TABLES.rockataka;
}

export const EtherView: React.FC<ViewProps> = ({
  station,
  activeStation,
  currentStation,
}) => {
  const active = station || activeStation || currentStation || null;
  const src = resolveOrderUrl(active);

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
          backgroundColor: "#07070a",
          filter: "invert(0.94) hue-rotate(180deg) contrast(1.08) brightness(0.95)",
        }}
      >
        <iframe
          key={src}
          src={src}
          title="Стол заказов"
          loading="eager"
          style={{
            width: "136%",
            height: "136%",
            border: "none",
            transform: "scale(0.735)",
            transformOrigin: "0 0",
            backgroundColor: "#ffffff",
            display: "block",
          }}
        />
      </div>
    </div>
  );
};

export const InfoView: React.FC<ViewProps> = () => {
  return (
    <div
      style={{
        width: "100%",
        maxHeight: "calc(100vh - 235px)",
        overflowY: "auto",
        padding: "18px 16px 24px",
        backgroundColor: "#0d0d12",
        borderRadius: "14px",
        border: "1px solid rgba(255, 255, 255, 0.08)",
        color: "#f4f4f6",
      }}
    >
      <div
        style={{
          fontSize: "11px",
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          color: "#ef4444",
          fontWeight: 700,
          marginBottom: "6px",
        }}
      >
        РАДИО АТАКА · ЕДИНАЯ СЕТЬ ЭФИРА
      </div>

      <h2
        style={{
          fontSize: "19px",
          lineHeight: 1.25,
          fontWeight: 800,
          margin: "0 0 12px 0",
          color: "#ffffff",
        }}
      >
        Круглосуточное онлайн-радио
      </h2>

      <p
        style={{
          fontSize: "14px",
          lineHeight: 1.55,
          color: "#c8c8d0",
          margin: "0 0 16px 0",
        }}
      >
        Флагманский канал «Рок Атака», а также станции Sintezi, Nevermind и
        Iridium в одном приложении с поддержкой стола заказов и фонового
        воспроизведения.
      </p>

      <div
        style={{
          padding: "12px 14px",
          borderRadius: "10px",
          backgroundColor: "rgba(239, 68, 68, 0.1)",
          border: "1px solid rgba(239, 68, 68, 0.28)",
          fontSize: "13px",
          color: "#fca5a5",
          fontWeight: 600,
        }}
      >
        Официальный сайт: rock-ataka.ru · Эфир 24/7
      </div>
    </div>
  );
};

export default EtherView;
