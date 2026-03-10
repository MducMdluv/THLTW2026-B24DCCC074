import React, { useEffect, useState } from "react";

interface Subject {
  id: number;
  name: string;
}

interface Session {
  id: number;
  subjectId: number;
  date: string;
  duration: number;
  content: string;
  note: string;
}

interface Goal {
  subjectId: number;
  target: number;
}

export default function BaiTap2() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [subjectName, setSubjectName] = useState("");

  useEffect(() => {
    setSubjects(JSON.parse(localStorage.getItem("subjects") || "[]"));
    setSessions(JSON.parse(localStorage.getItem("sessions") || "[]"));
    setGoals(JSON.parse(localStorage.getItem("goals") || "[]"));
  }, []);

  useEffect(() => {
    localStorage.setItem("subjects", JSON.stringify(subjects));
  }, [subjects]);

  useEffect(() => {
    localStorage.setItem("sessions", JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem("goals", JSON.stringify(goals));
  }, [goals]);

  const addSubject = () => {
    if (!subjectName) return;

    setSubjects([
      ...subjects,
      { id: Date.now(), name: subjectName },
    ]);
    setSubjectName("");
  };

  const deleteSubject = (id: number) => {
    setSubjects(subjects.filter((s) => s.id !== id));
    setSessions(sessions.filter((s) => s.subjectId !== id));
  };

  const addSession = (subjectId: number) => {
    const date = prompt("Nhập ngày (vd: 2026-03-01)");
    const duration = prompt("Nhập thời lượng (giờ)");
    const content = prompt("Nhập nội dung học");
    const note = prompt("Nhập ghi chú");

    if (!date || !duration) return;

    setSessions([
      ...sessions,
      {
        id: Date.now(),
        subjectId,
        date,
        duration: Number(duration),
        content: content || "",
        note: note || "",
      },
    ]);
  };

  const setGoal = (subjectId: number) => {
    const target = prompt("Nhập mục tiêu giờ học tháng");
    if (!target) return;

    const otherGoals = goals.filter((g) => g.subjectId !== subjectId);
    setGoals([...otherGoals, { subjectId, target: Number(target) }]);
  };

  const getTotalHours = (subjectId: number) => {
    const month = new Date().getMonth();

    return sessions
      .filter(
        (s) =>
          s.subjectId === subjectId &&
          new Date(s.date).getMonth() === month
      )
      .reduce((sum, s) => sum + s.duration, 0);
  };

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        paddingTop: "40px",
      }}
    >
      <div
        style={{
          width: "700px",
          background: "#ffffff",
          padding: "20px",
          borderRadius: "8px",
          boxShadow: "0 0 10px rgba(0,0,0,0.1)",
        }}
      >
        <h2 style={{ textAlign: "center" }}>Quản lý học tập</h2>

        <div style={{ marginBottom: "20px" }}>
          <h3>Thêm môn học</h3>
          <input
            type="text"
            value={subjectName}
            onChange={(e) => setSubjectName(e.target.value)}
            style={{ padding: "5px", marginRight: "10px" }}
          />
          <button onClick={addSubject}>Thêm</button>
        </div>

        <hr />

        {subjects.map((subject) => {
          const total = getTotalHours(subject.id);
          const goal = goals.find((g) => g.subjectId === subject.id);

          return (
            <div key={subject.id} style={{ marginTop: "20px" }}>
              <h4>{subject.name}</h4>

              <button onClick={() => addSession(subject.id)}>
                Thêm lịch học
              </button>{" "}
              <button onClick={() => setGoal(subject.id)}>
                Đặt mục tiêu
              </button>{" "}
              <button onClick={() => deleteSubject(subject.id)}>
                Xóa môn
              </button>

              <p>Tổng giờ tháng này: {total}</p>

              <p>
                {goal
                  ? total >= goal.target
                    ? "Đã đạt mục tiêu"
                    : "Chưa đạt mục tiêu"
                  : "Chưa đặt mục tiêu"}
              </p>

              <ul>
                {sessions
                  .filter((s) => s.subjectId === subject.id)
                  .map((s) => (
                    <li key={s.id}>
                      {s.date} - {s.duration} giờ - {s.content}
                    </li>
                  ))}
              </ul>

              <hr />
            </div>
          );
        })}
      </div>
    </div>
  );
}
