import { useRadio } from "../store";

export function EtherView() {
  const { station, tab } = useRadio();
  const isActive = tab === "ether";

  const orderUrl =
    (station as any)?.orderUrl ||
    (station?.id === "sintezi"
      ? "https://myradio24.com/ru/table/sintezi"
      : station?.id === "nevermind"
      ? "https://myradio24.com/ru/table/nevermind"
      : station?.id === "iridium"
      ? "https://myradio24.com/ru/table/iridium"
      : "https://myradio24.com/ru/table/rockataka");

  return (
    <section
      className={`view ${isActive ? "active" : ""}`}
      style={{
        padding: 0,
        background: "#07070a",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: "100%",
          height: "calc(100dvh - 210px)",
          background: "#07070a",
          overflow: "hidden",
          position: "relative",
        }}
      >
        <iframe
          key={orderUrl}
          src={orderUrl}
          title={`Стол заказов ${station?.name || "Рок Атака"}`}
          style={{
            width: "136%",
            height: "136%",
            border: "none",
            transform: "scale(0.735)",
            transformOrigin: "0 0",
            filter: "invert(0.94) hue-rotate(180deg) saturate(1.15) contrast(1.1)",
            background: "#ffffff",
            display: "block",
          }}
        />
      </div>
    </section>
  );
}

export function InfoView() {
  const { tab } = useRadio();
  const isActive = tab === "info";

  return (
    <section
      className={`view ${isActive ? "active" : ""}`}
      style={{
        padding: "16px",
        background: "#07070a",
        color: "#ffffff",
      }}
    >
      <div
        style={{
          background: "#0d0d14",
          border: "1px solid rgba(255, 255, 255, 0.08)",
          borderRadius: "16px",
          padding: "20px",
        }}
      >
        <div
          style={{
            fontSize: "12px",
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "#ff3b5c",
            marginBottom: "8px",
          }}
        >
          РАДИО АТАКА · ЕДИНАЯ СЕТЬ ЭФИРА
        </div>
        <h2
          style={{
            fontSize: "20px",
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
            color: "rgba(255, 255, 255, 0.78)",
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
            borderRadius: "12px",
            background: "rgba(255, 59, 92, 0.08)",
            border: "1px solid rgba(255, 59, 92, 0.25)",
            fontSize: "13px",
            color: "#ff7a90",
          }}
        >
          Официальный сайт: rock-ataka.ru · Эфир 24/7
        </div>
      </div>
    </section>
  );
}
