import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import "./style.css";

const fallbackQuestions = [
  {
    id: 1,
    question: "What does ACM stand for?",
    options: [
      "Association for Computing Machinery",
      "Advanced Computer Management",
      "Association of Computer Management",
      "Applied Computing Machine",
    ],
    answer: 0,
  },
  {
    id: 2,
    question: "What is the main focus of ACM-W?",
    options: [
      "Supporting women in computing",
      "Selling computers",
      "Game development only",
      "Computer hardware manufacturing",
    ],
    answer: 0,
  },
  {
    id: 3,
    question: "What does AI stand for?",
    options: [
      "Automated Internet",
      "Artificial Intelligence",
      "Advanced Information",
      "Artificial Internet",
    ],
    answer: 1,
  },
  {
    id: 4,
    question: "Which of these is an example of AI?",
    options: [
      "Voice assistant",
      "Calculator",
      "USB cable",
      "Keyboard",
    ],
    answer: 0,
  },
  {
    id: 5,
    question: "What is Machine Learning?",
    options: [
      "A programming language",
      "A way for computers to learn from data",
      "A computer component",
      "A type of keyboard",
    ],
    answer: 1,
  },
  {
    id: 6,
    question: "Which language is commonly used in AI and Machine Learning?",
    options: [
      "Python",
      "HTML",
      "CSS",
      "SQL only",
    ],
    answer: 0,
  },
  {
    id: 7,
    question: "What is a dataset?",
    options: [
      "A collection of data",
      "A computer monitor",
      "A programming error",
      "A web browser",
    ],
    answer: 0,
  },
  {
    id: 8,
    question: "Which technology is commonly used to build websites?",
    options: [
      "HTML",
      "JPEG",
      "MP3",
      "PDF",
    ],
    answer: 0,
  },
  {
    id: 9,
    question: "What does API stand for?",
    options: [
      "Application Programming Interface",
      "Advanced Program Internet",
      "Application Process Input",
      "Automated Programming Internet",
    ],
    answer: 0,
  },
  {
    id: 10,
    question: "What is the purpose of a database?",
    options: [
      "To store and manage data",
      "To increase screen brightness",
      "To create electricity",
      "To replace a keyboard",
    ],
    answer: 0,
  },
  {
    id: 11,
    question: "Which one is a popular AI technique?",
    options: [
      "Neural Networks",
      "Screen Printing",
      "File Compression only",
      "Typing",
    ],
    answer: 0,
  },
  {
    id: 12,
    question: "Which organization is ACM-W associated with?",
    options: [
      "Association for Computing Machinery",
      "NASA",
      "WHO",
      "ISRO",
    ],
    answer: 0,
  },
];

function App() {
  const [questions, setQuestions] = useState(fallbackQuestions);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(180);
  const [name, setName] = useState("");
  const [started, setStarted] = useState(false);

  useEffect(() => {
    fetchQuestions();
  }, []);

  useEffect(() => {
    if (!started || finished) return;

    if (timeLeft <= 0) {
      finishQuiz(answers);
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [started, finished, timeLeft]);

  async function fetchQuestions() {
    try {
      const { data, error } = await supabase
        .from("questions")
        .select("*")
        .order("id");

      if (!error && data && data.length >= 10) {
        const formatted = data.map((item) => ({
          id: item.id,
          question: item.question,
          options: item.options,
          answer: item.answer,
        }));

        setQuestions(formatted);
      }
    } catch (error) {
      console.log("Using fallback questions.");
    }

    setLoading(false);
  }

  function startQuiz() {
    if (!name.trim()) {
      alert("Please enter your name.");
      return;
    }

    setStarted(true);
    setCurrent(0);
    setSelected(null);
    setAnswers([]);
    setScore(0);
    setFinished(false);
    setTimeLeft(180);
  }

  function selectAnswer(index) {
    setSelected(index);
  }

  function nextQuestion() {
    if (selected === null) {
      alert("Please select an answer.");
      return;
    }

    const updatedAnswers = [...answers];
    updatedAnswers[current] = selected;
    setAnswers(updatedAnswers);

    if (current === questions.length - 1) {
      finishQuiz(updatedAnswers);
    } else {
      setCurrent(current + 1);
      setSelected(null);
    }
  }

  async function finishQuiz(finalAnswers) {
    let total = 0;

    questions.forEach((question, index) => {
      if (finalAnswers[index] === question.answer) {
        total++;
      }
    });

    setScore(total);
    setFinished(true);

    if (name.trim()) {
      try {
        await supabase.from("leaderboard").insert([
          {
            name: name.trim(),
            score: total,
            total_questions: questions.length,
          },
        ]);
      } catch (error) {
        console.log("Leaderboard save skipped.");
      }
    }
  }

  function restartQuiz() {
    setStarted(false);
    setFinished(false);
    setCurrent(0);
    setSelected(null);
    setAnswers([]);
    setScore(0);
    setTimeLeft(180);
  }

  function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(
      2,
      "0"
    )}`;
  }

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loader"></div>
        <p>Loading ACM-W Quiz...</p>
      </div>
    );
  }

  if (!started) {
    return (
      <div className="app">
        <div className="hero-card">
          <div className="logo">ACM<span>-W</span></div>

          <div className="badge">RECRUITMENT 2026</div>

          <h1>
            ACM-W <span>AI Quiz</span>
          </h1>

          <p className="description">
            Test your knowledge of ACM, Artificial Intelligence and
            basic computing concepts.
          </p>

          <div className="features">
            <div>
              <strong>{questions.length}</strong>
              <span>Questions</span>
            </div>

            <div>
              <strong>3:00</strong>
              <span>Time</span>
            </div>

            <div>
              <strong>MCQ</strong>
              <span>Format</span>
            </div>
          </div>

          <input
            className="name-input"
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <button className="primary-btn" onClick={startQuiz}>
            Start Quiz →
          </button>

          <p className="small-text">
            Built for ACM-W Recruitment Challenge 2026
          </p>
        </div>
      </div>
    );
  }

  if (finished) {
    const percentage = Math.round((score / questions.length) * 100);

    return (
      <div className="app">
        <div className="result-card">
          <div className="trophy">🏆</div>

          <p className="result-label">QUIZ COMPLETED</p>

          <h1>
            Well done, <span>{name}</span>!
          </h1>

          <div className="score-circle">
            <strong>{score}</strong>
            <span>/ {questions.length}</span>
          </div>

          <h2>{percentage}%</h2>

          <p className="result-message">
            {percentage >= 80
              ? "Excellent! You have a strong understanding of ACM and AI."
              : percentage >= 50
              ? "Good attempt! Keep learning and improving."
              : "Nice try! Keep practicing and learning more about AI."}
          </p>

          <button className="primary-btn" onClick={restartQuiz}>
            Try Again ↻
          </button>
        </div>
      </div>
    );
  }

  const question = questions[current];
  const progress = ((current + 1) / questions.length) * 100;

  return (
    <div className="quiz-page">
      <header className="quiz-header">
        <div className="logo">
          ACM<span>-W</span>
        </div>

        <div className="header-right">
          <div className="timer">⏱ {formatTime(timeLeft)}</div>
          <div className="question-count">
            {current + 1} / {questions.length}
          </div>
        </div>
      </header>

      <div className="progress-container">
        <div
          className="progress-bar"
          style={{ width: `${progress}%` }}
        ></div>
      </div>

      <main className="quiz-container">
        <div className="topic">ACM-W × ARTIFICIAL INTELLIGENCE</div>

        <h1 className="question-number">
          Question {String(current + 1).padStart(2, "0")}
        </h1>

        <h2 className="question-text">{question.question}</h2>

        <div className="options">
          {question.options.map((option, index) => (
            <button
              key={index}
              className={`option ${
                selected === index ? "selected" : ""
              }`}
              onClick={() => selectAnswer(index)}
            >
              <span className="option-letter">
                {String.fromCharCode(65 + index)}
              </span>

              <span>{option}</span>

              {selected === index && (
                <span className="check">✓</span>
              )}
            </button>
          ))}
        </div>

        <div className="bottom-section">
          <span className="progress-text">
            {current + 1} of {questions.length}
          </span>

          <button className="next-btn" onClick={nextQuestion}>
            {current === questions.length - 1
              ? "Finish Quiz"
              : "Next Question →"}
          </button>
        </div>
      </main>
    </div>
  );
}

export default App;