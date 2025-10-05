import React, { useEffect, useMemo, useState } from "react";

/** Types */
type Difficulty = "easy" | "medium" | "hard";
type Question = {
  id: number;
  category: string;
  difficulty: Difficulty;
  question: string;
  options: string[];
  answer: number; // index of correct option
};

type AnswerRecord = {
  qid: number;
  selected: number | null;
  correct: number;
  isCorrect: boolean;
  question: string;
  options: string[];
};

/** Sample question bank */
const ALL_QUESTIONS: Question[] = [
  { id: 1, category: "React", difficulty: "easy", question: "React is primarily a…", options: ["Framework", "Library", "Language", "Runtime"], answer: 1 },
  { id: 2, category: "React", difficulty: "easy", question: "Which hook creates state?", options: ["useRef", "useEffect", "useState", "useMemo"], answer: 2 },
  { id: 3, category: "React", difficulty: "medium", question: "Which prop name helps React identify list items?", options: ["id", "key", "name", "index"], answer: 1 },
  { id: 4, category: "React", difficulty: "medium", question: "`useEffect` runs by default…", options: ["Before render", "After commit", "Only once", "On build"], answer: 1 },
  { id: 5, category: "React", difficulty: "hard", question: "React reconciles elements primarily using…", options: ["Full DOM diff", "Element type + keys", "State values", "Component names"], answer: 1 },

  { id: 6, category: "JavaScript", difficulty: "easy", question: "`typeof null` is…", options: ["object", "null", "undefined", "number"], answer: 0 },
  { id: 7, category: "JavaScript", difficulty: "medium", question: "Create a shallow copy of an array:", options: ["arr.copy()", "[...arr]", "arr.assign()", "arr.clone()"], answer: 1 },
  { id: 8, category: "JavaScript", difficulty: "hard", question: "`Promise.allSettled` resolves when…", options: ["All fulfilled", "First fulfilled", "First settled", "All settled"], answer: 3 },

  { id: 9, category: "Web", difficulty: "easy", question: "Not Found HTTP status:", options: ["200", "301", "404", "500"], answer: 2 },
  { id:10, category: "Web", difficulty: "medium", question: "LocalStorage stores values as…", options: ["Any", "String", "JSON", "Buffer"], answer: 1 },
  { id:11, category: "Web", difficulty: "hard", question: "CORS is enforced by…", options: ["Browser", "Server", "DNS", "CDN"], answer: 0 },
];

const QUESTION_TIME = 15; // seconds

export default function App() {
  const categories = useMemo(
    () => Array.from(new Set(ALL_QUESTIONS.map((q) => q.category))),
    []
  );

  // Start screen state
  const [started, setStarted] = useState(false);
  const [category, setCategory] = useState<string>(categories[0] ?? "React");
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");

  // Quiz state
  const [qset, setQset] = useState<Question[]>([]);
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [locked, setLocked] = useState(false);
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME);
  const [records, setRecords] = useState<AnswerRecord[]>([]);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const total = qset.length;
  const currentQ = qset[idx];

  const startQuiz = () => {
    const filtered = ALL_QUESTIONS.filter(
      (q) => q.category === category && q.difficulty === difficulty
    );
    const finalSet = (filtered.length ? filtered : ALL_QUESTIONS.filter(q => q.category === category)).slice(0, 8);

    setQset(finalSet);
    setIdx(0);
    setSelected(null);
    setLocked(false);
    setTimeLeft(QUESTION_TIME);
    setRecords([]);
    setScore(0);
    setFinished(false);
    setStarted(true);
  };

  // Reset per question
  useEffect(() => {
    if (!started || finished) return;
    setTimeLeft(QUESTION_TIME);
    setSelected(null);
    setLocked(false);
  }, [idx, started, finished]);

  // Timer
  useEffect(() => {
    if (!started || finished || locked) return;
    const id = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(id);
          commitAnswer(null); // no selection on timeout
          next();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, finished, locked, idx]);

  const commitAnswer = (sel: number | null) => {
    if (!currentQ) return;
    const isCorrect = sel !== null && sel === currentQ.answer;
    setRecords((r) => [
      ...r,
      {
        qid: currentQ.id,
        selected: sel,
        correct: currentQ.answer,
        isCorrect,
        question: currentQ.question,
        options: currentQ.options,
      },
    ]);
    if (isCorrect) setScore((s) => s + 1);
  };

  const onSelect = (i: number) => {
    if (locked || finished) return;
    setSelected(i);
    setLocked(true);
    commitAnswer(i);
  };

  const next = () => {
    if (idx + 1 < total) {
      setIdx((n) => n + 1);
    } else {
      setFinished(true);
    }
  };

  // Simple styles (no Tailwind needed)
  const card: React.CSSProperties = { background: "#fff", borderRadius: 16, padding: 24, boxShadow: "0 10px 24px rgba(0,0,0,0.08)" };
  const btn: React.CSSProperties = { padding: "12px 16px", borderRadius: 12, border: "1px solid #e5e7eb", cursor: "pointer" };
  const primaryBtn: React.CSSProperties = { ...btn, background: "#4f46e5", color: "#fff", border: "none" };
  const chip: React.CSSProperties = { fontSize: 12, color: "#6b7280" };

  if (!started) {
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "linear-gradient(135deg,#eef2ff,#fafafa)" }}>
        <div style={{ ...card, width: 420 }}>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800, color: "#4338ca", textAlign: "center" }}>Quiz App</h1>
          <p style={{ textAlign: "center", color: "#6b7280", marginTop: 8 }}>
            Pick a category & difficulty to begin.
          </p>
          <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
            <label>
              <div style={{ fontSize: 12, color: "#374151", marginBottom: 4 }}>Category</div>
              <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ ...btn, width: "100%" }}>
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <label>
              <div style={{ fontSize: 12, color: "#374151", marginBottom: 4 }}>Difficulty</div>
              <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as Difficulty)} style={{ ...btn, width: "100%" }}>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </label>
          </div>
          <button onClick={startQuiz} style={{ ...primaryBtn, width: "100%", marginTop: 16 }}>Start Quiz</button>
        </div>
      </div>
    );
  }

  if (finished) {
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "linear-gradient(135deg,#eef2ff,#fafafa)" }}>
        <div style={{ ...card, width: 720 }}>
          <h2 style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>Quiz Completed 🎉</h2>
          <p style={{ color: "#6b7280", marginTop: 6 }}>Your Score: <b style={{ color: "#4338ca" }}>{score}</b> / {records.length}</p>

          <div style={{ marginTop: 16, display: "grid", gap: 12, maxHeight: 360, overflow: "auto", paddingRight: 8 }}>
            {records.map((r, i) => (
              <div key={r.qid} style={{ border: "1px solid #e5e7eb", borderRadius: 12, padding: 12 }}>
                <div style={{ fontWeight: 600, marginBottom: 6 }}>{i + 1}. {r.question}</div>
                <div style={{ fontSize: 14 }}>
                  Your answer:{" "}
                  <span style={{ fontWeight: 600, color: r.isCorrect ? "#16a34a" : "#dc2626" }}>
                    {r.selected !== null ? r.options[r.selected] : "— (no answer)"}
                  </span>
                </div>
                {!r.isCorrect && (
                  <div style={{ fontSize: 14, color: "#374151" }}>
                    Correct: <b>{r.options[r.correct]}</b>
                  </div>
                )}
              </div>
            ))}
          </div>

          <button onClick={() => setStarted(false)} style={{ ...primaryBtn, width: "100%", marginTop: 16 }}>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!currentQ) {
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
        <div style={card}>
          <p>No questions available for your selection.</p>
          <button onClick={() => setStarted(false)} style={{ ...primaryBtn, marginTop: 8 }}>Go Back</button>
        </div>
      </div>
    );
  }

  const progress = ((idx) / Math.max(1, total)) * 100;

  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "linear-gradient(135deg,#eef2ff,#fafafa)" }}>
      <div style={{ ...card, width: 720 }}>
        {/* Top bar */}
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
          <span style={chip}>Question {idx + 1} / {total}</span>
          <span style={{ ...chip, fontWeight: 700, color: "#dc2626" }}>⏳ {timeLeft}s</span>
        </div>

        {/* Progress */}
        <div style={{ width: "100%", height: 8, background: "#e5e7eb", borderRadius: 999 }}>
          <div style={{ width: `${progress}%`, height: 8, background: "#4f46e5", borderRadius: 999, transition: "width .3s" }} />
        </div>

        {/* Question */}
        <div style={{ marginTop: 16 }}>
          <div style={{ fontSize: 18, fontWeight: 700 }}>{currentQ.question}</div>
          <div style={{ ...chip, marginTop: 4 }}>
            Category: {currentQ.category} • Difficulty: {currentQ.difficulty}
          </div>
        </div>

        {/* Options */}
        <div style={{ display: "grid", gap: 10, marginTop: 16 }}>
          {currentQ.options.map((opt, i) => {
            const isCorrect = locked && i === currentQ.answer;
            const isWrongSel = locked && selected === i && i !== currentQ.answer;
            const bg = isCorrect ? "#16a34a" : isWrongSel ? "#dc2626" : "#fff";
            const color = isCorrect || isWrongSel ? "#fff" : "#111827";
            const border = isCorrect || isWrongSel ? "transparent" : "#e5e7eb";
            return (
              <button
                key={i}
                disabled={locked}
                onClick={() => onSelect(i)}
                style={{ ...btn, background: bg, color, borderColor: border, textAlign: "left" }}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {/* Next */}
        <button
          onClick={() => {
            if (!locked) commitAnswer(selected);
            next();
          }}
          style={{ ...primaryBtn, width: "100%", marginTop: 16 }}
        >
          {idx + 1 === total ? "Finish" : "Next"}
        </button>
      </div>
    </div>
  );
}