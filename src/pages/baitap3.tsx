import { useState } from "react";

const BaiTap3 = () => {

  const [result, setResult] = useState("");
  const [history, setHistory] = useState<string[]>([]);

  const play = (player: number) => {

    const computer = Math.floor(Math.random() * 3) + 1;

    let ban = "";
    let may = "";

    if (player === 1) ban = "Kéo";
    else if (player === 2) ban = "Búa";
    else ban = "Bao";

    if (computer === 1) may = "Kéo";
    else if (computer === 2) may = "Búa";
    else may = "Bao";

    let ketqua = "";

    if (player === computer) {
      ketqua = "Hòa";
    }
    else if (
      (player === 1 && computer === 3) ||
      (player === 2 && computer === 1) ||
      (player === 3 && computer === 2)
    ) {
      ketqua = "Bạn thắng";
    }
    else {
      ketqua = "Bạn thua";
    }

    const text = `Bạn: ${ban} | Máy: ${may} → ${ketqua}`;

    setResult(text);
    setHistory([...history, text]);
  };

  return (
    <div style={{ padding: 30, textAlign: "center" }}>

      <h2>Game Kéo Búa Bao</h2>

      <button onClick={() => play(1)}>✌️ Kéo</button>
      <button onClick={() => play(2)}>✊ Búa</button>
      <button onClick={() => play(3)}>✋ Bao</button>

      <h3 style={{ marginTop: 20 }}>{result}</h3>

      <h4>Lịch sử</h4>

      <ul>
        {history.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>

    </div>
  );
};

export default BaiTap3;