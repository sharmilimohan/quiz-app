import React, { useState, useEffect, useRef } from "react";
import "./App.css";

export default function QuizApp() {
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState([]);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const sidebarRef = useRef(null);

  const shuffleArray = (array) => array.sort(() => Math.random() - 0.5);

  // Fetch quiz questions
  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const res = await fetch(
          "https://opentdb.com/api.php?amount=30&category=9&difficulty=easy&type=multiple"
        );
        const data = await res.json();
        const formattedQuestions = data.results.map((q) => ({
          question: q.question,
          options: shuffleArray([q.correct_answer, ...q.incorrect_answers]),
          correct_answer: q.correct_answer,
        }));

        setQuestions(formattedQuestions);
        setUserAnswers(Array(formattedQuestions.length).fill(null));
        setLoading(false);
      } catch (error) {
        console.error("Failed to fetch quiz:", error);
        setLoading(false);
      }
    };

    fetchQuiz();
  }, []);

  // Close sidebar on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        sidebarRef.current &&
        !sidebarRef.current.contains(event.target) &&
        !event.target.classList.contains("toggle-settings-btn")
      ) {
        setSidebarOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSkip = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setIsFinished(true);
    }
  };

  const handleOptionSelect = (option) => {
    const updatedAnswers = [...userAnswers];
    updatedAnswers[currentIndex] = option;
    setUserAnswers(updatedAnswers);

    if (option === questions[currentIndex].correct_answer) {
      setScore((prev) => prev + 1);
    }

    setTimeout(() => {
      if (currentIndex + 1 < questions.length) {
        setCurrentIndex(currentIndex + 1);
      } else {
        setIsFinished(true);
      }
    }, 500);
  };

  const calculateGrade = () => {
    const percentage = (score / questions.length) * 100;
    if (percentage >= 90) return "A+ (Excellent)";
    if (percentage >= 75) return "A (Very Good)";
    if (percentage >= 60) return "B (Good)";
    if (percentage >= 40) return "C (Pass)";
    return "F (Fail)";
  };

  if (loading) return <p className="text-center mt-10">Loading quiz...</p>;

  if (isFinished) {
    return (
      <div className="quiz-container text-center p-6">
        <h2 className="text-2xl font-bold">Quiz Finished 🎉</h2>
        <p className="mt-4 text-lg">
          Your Score: {score} / {questions.length}
        </p>
        <p className="mt-2 text-xl font-semibold text-green-600">
          Grade: {calculateGrade()}
        </p>
        <button
          className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          onClick={() => {
            setScore(0);
            setCurrentIndex(0);
            setIsFinished(false);
            setUserAnswers(Array(questions.length).fill(null));
          }}
        >
          Restart Quiz 🔄
        </button>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];

  return (
    <div className="quiz-wrapper flex">
      {/* Main Quiz Section */}
      <div className="quiz-container flex-1 p-4">
     

        <h1>Quiz App</h1>
        <h2 className="text-xl font-semibold mb-4">
          Q{currentIndex + 1}.{" "}
          <span
            dangerouslySetInnerHTML={{ __html: currentQuestion.question }}
          />
        </h2>

        <div className="options">
          {currentQuestion.options.map((option, idx) => (
            <label
              key={idx}
              className={`block p-3 rounded-lg border cursor-pointer
                 ${
                   userAnswers[currentIndex] === option
                     ? "bg-blue-200 border-blue-500"
                     : "bg-gray-100"
                 }
               `}
            >
              <input
                type="radio"
                name={`option-${currentIndex}`}
                value={option}
                checked={userAnswers[currentIndex] === option}
                onChange={() => handleOptionSelect(option)}
                className="hidden"
              />
              <span dangerouslySetInnerHTML={{ __html: option }} />
            </label>
          ))}
        </div>

        <div className="button-group flex gap-4 mt-4">
          <button onClick={handleSkip} className="btn-skip">
            Skip
          </button>
        </div>
      </div>

      {/* Settings Button */}
      <button
        className="toggle-settings-btn"
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        ⚙️
      </button>

      {/* Sidebar */}
      <div ref={sidebarRef} className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-header">
          <h3>Questions</h3>
      
        </div>
        <div className="circle-container">
          {questions.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`circle-btn ${idx === currentIndex ? "active" : ""}`}
            >
              {idx + 1}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
