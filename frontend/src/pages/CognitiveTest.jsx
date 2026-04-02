import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const questionsList = [
  { id: 1, text: "What is the current year?", type: "year" },
  { id: 2, text: "What month are we in?", type: "month" },
  { id: 3, text: "What day of the week is it?", type: "day" },
  { id: 4, text: "Can you name the city we are in?", type: "city" },
];

const CognitiveTest = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [results, setResults] = useState([]);
  const [repetitionCount, setRepetitionCount] = useState(0);
  const [startTime, setStartTime] = useState(Date.now());
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    if (!completed && currentIdx < questionsList.length) {
      const q = questionsList[currentIdx];
      setStartTime(Date.now());
      speakText(q.text);
    }
  }, [currentIdx, completed]);

  const speakText = (text) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleNext = async () => {
    const timeTaken = Date.now() - startTime;
    const currentQ = questionsList[currentIdx];
    
    // Simple verification (mocked logic for correctness)
    const normalizedAns = answer.toLowerCase().trim();
    let isCorrect = false;
    const today = new Date();

    if (currentQ.type === 'year' && normalizedAns === today.getFullYear().toString()) isCorrect = true;
    else if (currentQ.type === 'month' && normalizedAns.includes(today.toLocaleString('default', { month: 'long' }).toLowerCase())) isCorrect = true;
    else if (currentQ.type === 'day' && normalizedAns.includes(today.toLocaleString('default', { weekday: 'long' }).toLowerCase())) isCorrect = true;
    else if (currentQ.type === 'city') isCorrect = true; // Hard to verify without location sync, assume correct if not empty for this demo

    const updatedResults = [...results, {
      questionText: currentQ.text,
      providedAnswer: answer,
      isCorrect,
      responseTimeMs: timeTaken
    }];
    setResults(updatedResults);
    setAnswer('');
    
    if (currentIdx + 1 < questionsList.length) {
      setCurrentIdx(currentIdx + 1);
    } else {
      setCompleted(true);
      await submitTest(updatedResults);
    }
  };

  const handleRepeatQuestion = () => {
    setRepetitionCount(prev => prev + 1);
    speakText(questionsList[currentIdx].text);
  };

  const submitTest = async (finalResults) => {
    try {
      await axios.post('http://localhost:5000/api/assessments', {
        questions: finalResults,
        repetitionCount
      }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
    } catch (err) {
      console.error("Test submission failed", err);
    }
  };

  if (completed) {
    return (
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl p-8 mt-10 text-center animate-fade-in">
        <h2 className="text-4xl font-bold text-green-600 mb-6">Test Completed!</h2>
        <p className="text-xl text-gray-700 mb-8">Great job today. Your responses have been saved.</p>
        <button onClick={() => navigate('/')} className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xl transition-colors">
          Return Home
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl p-8 mt-10">
      <div className="mb-8 flex justify-between items-center bg-blue-50 p-4 rounded-lg">
        <span className="text-blue-800 font-semibold text-xl">Question {currentIdx + 1} of {questionsList.length}</span>
        <button onClick={handleRepeatQuestion} className="bg-blue-200 hover:bg-blue-300 text-blue-800 px-4 py-2 rounded-lg font-bold transition-colors">
          🔊 Repeat Question
        </button>
      </div>
      
      <h2 className="text-3xl font-bold text-gray-800 mb-8 line-clamp-3">
        {questionsList[currentIdx]?.text}
      </h2>

      <input 
        type="text" 
        value={answer} 
        onChange={e => setAnswer(e.target.value)}
        className="w-full p-4 border-2 border-gray-300 rounded-lg text-2xl mb-8 focus:outline-none focus:border-blue-500 transition-colors"
        placeholder="Type or dictate your answer..."
        autoFocus
      />

      <button 
        onClick={handleNext}
        disabled={!answer.trim()}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-4 rounded-xl text-2xl transition-colors shadow-md"
      >
        Next
      </button>
    </div>
  );
};

export default CognitiveTest;
