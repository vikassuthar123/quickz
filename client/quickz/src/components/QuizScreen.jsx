import React, { useEffect, useState, useRef } from 'react';
import hljs from 'highlight.js';
import 'highlight.js/styles/atom-one-dark.css';
import TerminalFrame from './TerminalFrame.jsx';
import Leaderboard from './LeaderBoard.jsx';

const KEYS = ['A', 'B', 'C', 'D'];

export default function QuizScreen({ question, result, roomState, selfId, isHost, onAnswer, onNext }) {
  const [selected, setSelected] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const timerRef = useRef(null);
  const codeRef = useRef(null);

  useEffect(() => {
    setSelected(null);
    if (question) {
      setTimeLeft(question.timeLimitSec);
    }
  }, [question?.index]);

  useEffect(() => {
    if (question && !result) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => Math.max(prev - 1, 0));
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [question, result]);

  useEffect(() => {
    if (question?.codeSnippet && codeRef.current) {
      delete codeRef.current.dataset.highlighted;
      hljs.highlightElement(codeRef.current);
    }
  }, [question?.codeSnippet]);

  if (!question) {
    return <div className="p-8 text-center text-slate-500 animate-pulse font-medium">Loading...</div>;
  }

  const progressPct = question.timeLimitSec ? (timeLeft / question.timeLimitSec) * 100 : 0;
  
  const getProgressBarColor = () => {
    if (progressPct > 50) return 'bg-indigo-500';
    if (progressPct > 20) return 'bg-amber-500';
    return 'bg-red-500';
  };

  const handlePick = (idx) => {
    if (selected !== null || result) return;
    setSelected(idx);
    onAnswer(idx);
  };

  const getOptionStyles = (idx) => {
    const base = "flex items-center gap-4 p-4 rounded-lg border-2 text-left font-medium transition-all duration-200 w-full ";
    
    if (result) {
      if (idx === result.correctIndex) return base + "bg-green-50 border-green-500 text-green-800 shadow-sm";
      if (idx === selected) return base + "bg-red-50 border-red-500 text-red-800";
      return base + "bg-slate-50 border-slate-200 text-slate-400 opacity-70 cursor-not-allowed";
    }
    
    if (idx === selected) {
      return base + "bg-indigo-50 border-indigo-500 text-indigo-800 shadow-md ring-2 ring-indigo-200 ring-offset-1";
    }
    
    return base + "bg-white border-slate-300 text-slate-700 hover:border-indigo-400 hover:bg-slate-50 hover:shadow-sm";
  };

  return (
    <TerminalFrame title={`Q. ${question.index + 1}`}>
      <div className="bg-white rounded-b-md shadow-xl border-x border-b border-slate-200 overflow-hidden flex flex-col">
        
        <div className="flex justify-between items-center p-6 border-b border-slate-100 bg-slate-50/50">
          <span className="font-semibold text-slate-600 tracking-wide">
            Question {question.index + 1} <span className="text-slate-400 font-normal">/ {question.total}</span>
          </span>
          <span className={`font-bold tabular-nums tracking-wider ${timeLeft <= 5 && !result ? 'text-red-500 animate-pulse' : 'text-slate-700'}`}>
            {result ? 'Revealed' : `00:${timeLeft.toString().padStart(2, '0')}`}
          </span>
        </div>

        {!result && (
          <div className="w-full h-1.5 bg-slate-100">
            <div 
              className={`h-full transition-all duration-1000 ease-linear ${getProgressBarColor()}`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        )}

        <div className="p-6 md:p-8 flex flex-col gap-8">
        
          <div className="space-y-6">
            <h2 className="text-xl md:text-2xl font-bold text-slate-800 leading-relaxed">
              {question.question}
            </h2>
            {question.codeSnippet && (
              <div className="bg-slate-900 rounded-lg p-5 shadow-inner overflow-x-auto border border-slate-700">
                <pre className="text-slate-50 font-mono text-sm leading-relaxed">
                  <code ref={codeRef}>
                    {question.codeSnippet}
                  </code>
                </pre>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {question.options.map((opt, idx) => (
              <button 
                key={idx} 
                className={getOptionStyles(idx)}
                disabled={selected !== null || !!result} 
                onClick={() => handlePick(idx)}
              >
                <span className="flex items-center justify-center w-8 h-8 rounded bg-white border border-slate-200 text-slate-500 font-bold text-sm shadow-sm shrink-0">
                  {KEYS[idx]}
                </span>
                <span className="leading-snug">{opt}</span>
              </button>
            ))}
          </div>

          {selected !== null && !result && (
            <div className="flex items-center justify-center gap-3 text-indigo-600 font-medium p-4 bg-indigo-50/50 rounded-lg animate-pulse border border-indigo-100/50">
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Answer locked. Waiting for other players...
            </div>
          )}

          {result && (
            <div className="mt-4 space-y-8 animate-fade-in">
              <div className={`p-6 rounded-lg border flex flex-col gap-2 shadow-sm ${
                selected === result.correctIndex 
                  ? 'bg-green-50 border-green-300 text-green-900' 
                  : 'bg-red-50 border-red-300 text-red-900'
              }`}>
                <h3 className="text-lg font-bold">
                  {selected === result.correctIndex ? 'Correct!' : selected === null ? 'Timeout Exceeded' : 'Incorrect'}
                </h3>
                <p className="text-sm opacity-90 leading-relaxed font-medium">{result.explanation}</p>
              </div>

              <Leaderboard players={result.leaderboard} selfId={selfId} />

              <div className="pt-4 border-t border-slate-200">
                {isHost ? (
                  <button 
                    className="w-full text-center px-8 py-4 rounded-md transition-all duration-200 text-lg font-bold shadow-md bg-indigo-600 hover:bg-indigo-700 text-white hover:shadow-lg hover:-translate-y-0.5 focus:outline-none focus:ring-4 focus:ring-indigo-300"
                    onClick={onNext}
                  >
                    Next Question
                  </button>
                ) : (
                  <div className="text-center text-slate-500 font-medium py-4 bg-slate-50 rounded-md border border-slate-200 flex items-center justify-center gap-3 shadow-inner">
                    <span className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-500"></span>
                    </span>
                    Waiting for host to continue...
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </TerminalFrame>
  );
}