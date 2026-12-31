import React from "react";

export const OrderDeskView: React.FC = () => {
  return (
    <div
      style={{
        width: "100%",
        height: "calc(100vh - 235px)",
        overflow: "hidden",
        backgroundColor: "#07070a",
        position: "relative",
        borderRadius: "14px",
        border: "1px solid rgba(255, 255, 255, 0.08)",
      }}
    >
      <iframe
        src="https://myradio24.com/ru/table/rockataka"
        title="Стол заказов"
        style={{
          width: "136%",
          height: "136%",
          border: "none",
          backgroundColor: "#07070a",
          transform: "scale(0.735)",
          transformOrigin: "top left",
          colorScheme: "dark",
        }}
      />
    </div>
  );
};

export const AboutRadioView: React.FC = () => {
  return (
    <div className="p-4 text-zinc-200 space-y-4">
      <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-4 space-y-2">
        <h2 className="text-lg font-bold text-white tracking-wide">РАДИО АТАКА</h2>
        <p className="text-sm text-zinc-400 leading-relaxed">
          Флагман рок-эфира 24/7. Русский и зарубежный рок, новинки, живые подборки и стол заказов в прямом эфире.
        </p>
      </div>
    </div>
  );
};
