import React from "react";
import { useRadio } from "../store";

const ORDER_URLS: Record<string, string> = {
  rockataka: "https://myradio24.com/ru/table/rockataka",
  ataka: "https://myradio24.com/ru/table/rockataka",
  sintezi: "https://myradio24.com/ru/table/sintezi",
  nevermind: "https://myradio24.com/ru/table/nevermind",
  iridium: "https://myradio24.com/ru/table/iridium",
};

export const EtherView: React.FC<any> = (props) => {
  let storeStation: any = null;
  try {
    const state = useRadio();
    storeStation = state?.station || null;
  } catch {
    storeStation = null;
  }

  const station = props?.station || storeStation;
  const stationKey = String(station?.id || station?.slug || "rockataka").toLowerCase();
  const tableUrl =
    station?.orderUrl ||
    station?.tableUrl ||
    ORDER_URLS[stationKey] ||
    "https://myradio24.com/ru/table/rockataka";

  return (
    <div
      style={{
        width: "100%",
        height: "calc(100vh - 235px)",
        backgroundColor: "#07070a",
        overflow: "hidden",
        borderRadius: "14px",
        border: "1px solid rgba(255, 255, 255, 0.08)",
        position: "relative",
      }}
    >
      <iframe
        key={tableUrl}
        src={tableUrl}
        title="Стол заказов"
        style={{
          width: "136%",
          height: "136%",
          border: "none",
          backgroundColor: "#ffffff",
          transform: "scale(0.735)",
          transformOrigin: "top left",
          filter: "invert(0.955) hue-rotate(180deg) contrast(1.08)",
        }}
      />
    </div>
  );
};

export const InfoView: React.FC<any> = () => {
  return (
    <div
      style={{
        width: "100%",
        padding: "18px 16px",
        backgroundColor: "#0d0d12",
        borderRadius: "16px",
        border: "1px solid rgba(255, 255, 255, 0.08)",
        color: "#f4f4f6",
      }}
    >
      <div
        style={{
          fontSize: "11px",
          fontWeight: 700,
          letterSpacing: "0.08em",
          color: "#e11d48",
          textTransform: "uppercase",
          marginBottom: "8px",
        }}
      >
        РАДИО АТАКА · ЕДИНАЯ СЕТЬ ЭФИРА
      </div>
      <div
        style={{
          fontSize: "20px",
          fontWeight: 800,
          lineHeight: 1.25,
          marginBottom: "10px",
        }}
      >
        Круглосуточное онлайн-радио
      </div>
      <div
        style={{
          fontSize: "14px",
          lineHeight: 1.5,
          color: "#a1a1aa",
          marginBottom: "16px",
        }}
      >
        Флагманский канал «Рок Атака», а также станции Sintezi, Nevermind и Iridium в одном приложении с поддержкой стола заказов и фонового воспроизведения.
      </div>
      <div
        style={{
          padding: "12px 14px",
          backgroundColor: "rgba(225, 29, 72, 0.1)",
          border: "1px solid rgba(225, 29, 72, 0.25)",
          borderRadius: "12px",
          fontSize: "13px",
          color: "#fda4af",
        }}
      >
        Официальный сайт: rock-ataka.ru · Эфир 24/7
      </div>
    </div>
  );
};

export default EtherView;
