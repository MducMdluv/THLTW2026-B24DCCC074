import React, { useState } from "react";

const BaiTap1 = () => {
  const [randomNumber, setRandomNumber] = useState(
    Math.floor(Math.random() * 100) + 1
  );
  const [guess, setGuess] = useState("");
  const [message, setMessage] = useState("");
  const [remainingTurns, setRemainingTurns] = useState(10);
  const [gameOver, setGameOver] = useState(false);

  const checkGuess = () => {
    if (gameOver) return;

    const number = Number(guess);

    if (!number || number < 1 || number > 100) {
      setMessage("Vui lòng nhập số từ 1 đến 100!");
      return;
    }

    const newTurns = remainingTurns - 1;
    setRemainingTurns(newTurns);

    if (number < randomNumber) {
      setMessage("Bạn đoán quá thấp!");
    } else if (number > randomNumber) {
      setMessage("Bạn đoán quá cao!");
    } else {
      setMessage("🎉 Chúc mừng! Bạn đã đoán đúng!");
      setGameOver(true);
      return;
    }

    if (newTurns === 0) {
      setMessage(` Bạn đã hết lượt! Số đúng là ${randomNumber}`);
      setGameOver(true);
    }

    setGuess("");
  };

  return (
    <div style={{ padding: 30 }}>
      <h2>Trò chơi đoán số</h2>
      <p>Bạn có {remainingTurns} lượt đoán</p>

      <input
        type="number"
        value={guess}
        onChange={(e) => setGuess(e.target.value)}
        disabled={gameOver}
      />

      <button onClick={checkGuess} disabled={gameOver}>
        Đoán
      </button>

      <p style={{ marginTop: 20 }}>{message}</p>
    </div>
  );
};

export default BaiTap1;