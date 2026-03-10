import { useState } from "react";

type Question = {
  id: number;
  subject: string;
  content: string;
  difficulty: string;
  knowledge: string;
};

const BaiTap4 = () => {

  const [questions, setQuestions] = useState<Question[]>([]);
  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");
  const [difficulty, setDifficulty] = useState("Dễ");
  const [knowledge, setKnowledge] = useState("");
  const [exam, setExam] = useState<Question[]>([]);

  const addQuestion = () => {
    const q: Question = {
      id: Date.now(),
      subject,
      content,
      difficulty,
      knowledge
    };

    setQuestions([...questions, q]);
    setContent("");
  };

  const createExam = () => {
    const easy = questions.filter(q => q.difficulty === "Dễ");
    const medium = questions.filter(q => q.difficulty === "Trung bình");
    const hard = questions.filter(q => q.difficulty === "Khó");

    if (easy.length < 1 || medium.length < 1 || hard.length < 1) {
      alert("Không đủ câu hỏi để tạo đề");
      return;
    }

    const newExam = [
      easy[Math.floor(Math.random()*easy.length)],
      medium[Math.floor(Math.random()*medium.length)],
      hard[Math.floor(Math.random()*hard.length)]
    ];

    setExam(newExam);
  };

  return (
    <div style={{padding:30}}>

      <h2>Ngân hàng câu hỏi</h2>

      <input
        placeholder="Môn học"
        value={subject}
        onChange={(e)=>setSubject(e.target.value)}
      />

      <input
        placeholder="Khối kiến thức"
        value={knowledge}
        onChange={(e)=>setKnowledge(e.target.value)}
      />

      <select
        value={difficulty}
        onChange={(e)=>setDifficulty(e.target.value)}
      >
        <option>Dễ</option>
        <option>Trung bình</option>
        <option>Khó</option>
      </select>

      <input
        placeholder="Nội dung câu hỏi"
        value={content}
        onChange={(e)=>setContent(e.target.value)}
      />

      <button onClick={addQuestion}>Thêm câu hỏi</button>

      <h3>Danh sách câu hỏi</h3>

      <ul>
        {questions.map(q => (
          <li key={q.id}>
            {q.subject} | {q.difficulty} | {q.knowledge} : {q.content}
          </li>
        ))}
      </ul>

      <hr/>

      <h2>Tạo đề thi</h2>

      <button onClick={createExam}>Tạo đề thi</button>

      <ul>
        {exam.map(q => (
          <li key={q.id}>
            {q.difficulty} : {q.content}
          </li>
        ))}
      </ul>

    </div>
  );
};

export default BaiTap4;