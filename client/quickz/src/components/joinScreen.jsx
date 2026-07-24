import { useState } from 'react';
import TerminalFrame from './TerminalFrame.jsx'; 

const TOPICS = ['JavaScript', 'Python', 'Data Structures & Algorithms', 'Web Development', 'SQL & Databases', 'General Programming'];
const DIFFICULTIES = ['easy', 'medium', 'hard'];
const QUESTION_COUNTS = [5, 8, 10, 12, 15];
const TIME_OPTIONS = [10, 15, 20, 30, 45];

export default function JoinScreen({ onCreateRoom, onJoinRoom, loading, error }) {
  const [mode, setMode] = useState('host');
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  
  const [topic, setTopic] = useState(TOPICS[0]);
  const [difficulty, setDifficulty] = useState('medium');
  const [numQuestions, setNumQuestions] = useState(8);
  const [questionTimeSec, setQuestionTimeSec] = useState(20);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const trimmedName = name.trim();
    if (!trimmedName) return;

    if (mode === 'host') {
      onCreateRoom({ 
        name: trimmedName, 
        settings: { topic, difficulty, numQuestions, questionTimeSec } 
      });
    } else {
      const trimmedCode = code.trim().toUpperCase();
      if (!trimmedCode) return;
      
      onJoinRoom({ name: trimmedName, code: trimmedCode });
    }
  };

  const labelClass = "block text-sm font-semibold text-slate-700 mb-2 tracking-wide";
  const inputClass = "w-full bg-slate-50 border border-slate-300 text-slate-900 p-3 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all duration-200 shadow-sm";
  
  // Reusable function to determine button styles based on active state
  const getSelectorStyle = (isActive) => {
    return `px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 border ${
      isActive 
        ? 'bg-indigo-100 border-indigo-500 text-indigo-700 shadow-sm' 
        : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50 hover:border-slate-400'
    }`;
  };

  return (
    <TerminalFrame title="New Game Setup">
      <div className="p-6 md:p-8 bg-white rounded-b-md shadow-xl border-x border-b border-slate-200 text-slate-800">
        
        <div className="flex gap-4 border-b border-slate-200 mb-8">
          <button 
            type="button" 
            onClick={() => setMode('host')}
            className={`pb-3 px-2 font-semibold transition-all duration-200 border-b-2 ${
              mode === 'host' 
                ? 'border-indigo-600 text-indigo-700' 
                : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
            }`}
          >
            Host a Game
          </button>
          <button 
            type="button" 
            onClick={() => setMode('join')}
            className={`pb-3 px-2 font-semibold transition-all duration-200 border-b-2 ${
              mode === 'join' 
                ? 'border-indigo-600 text-indigo-700' 
                : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
            }`}
          >
            Join a Game
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded-r-md mb-8 text-sm shadow-sm flex items-center gap-3">
            <span className="font-bold">Error:</span> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="field group">
            <label htmlFor="name" className={labelClass}>Your Name</label>
            <input
              id="name"
              type="text"
              value={name}
              maxLength={20}
              placeholder="e.g. Ada Lovelace"
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
              autoFocus
            />
          </div>

          {mode === 'join' && (
            <div className="field group animate-fade-in">
              <label htmlFor="code" className={labelClass}>Room Code</label>
              <input
                id="code"
                type="text"
                value={code}
                maxLength={5}
                placeholder="X7K2P"
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                className={`${inputClass} uppercase font-bold text-lg tracking-widest`}
              />
            </div>
          )}

          {mode === 'host' && (
            <div className="space-y-8 animate-fade-in">
              
              {/* Topic Selector */}
              <div className="field">
                <label className={labelClass}>Select Topic</label>
                <div className="flex flex-wrap gap-2">
                  {TOPICS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTopic(t)}
                      className={getSelectorStyle(topic === t)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Difficulty Selector */}
              <div className="field">
                <label className={labelClass}>Difficulty Level</label>
                <div className="flex flex-wrap gap-2">
                  {DIFFICULTIES.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDifficulty(d)}
                      className={`${getSelectorStyle(difficulty === d)} capitalize`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Number of Questions Selector */}
                <div className="field">
                  <label className={labelClass}>Question Count</label>
                  <div className="flex flex-wrap gap-2">
                    {QUESTION_COUNTS.map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setNumQuestions(n)}
                        className={getSelectorStyle(numQuestions === n)}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Time Per Question Selector */}
                <div className="field">
                  <label className={labelClass}>Seconds Per Question</label>
                  <div className="flex flex-wrap gap-2">
                    {TIME_OPTIONS.map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setQuestionTimeSec(n)}
                        className={getSelectorStyle(questionTimeSec === n)}
                      >
                        {n}s
                      </button>
                    ))}
                  </div>
                </div>
              </div>

            </div>
          )}

          <div className="pt-4 border-t border-slate-200">
            <button 
              type="submit" 
              disabled={loading}
              
              className={`w-full text-center mt-4 px-8 py-4 rounded-md transition-all duration-200 flex items-center justify-center text-lg font-bold shadow-md ${
                loading 
                  ? 'bg-slate-300 text-slate-500 cursor-not-allowed' 
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white hover:shadow-lg hover:-translate-y-0.5'
              }`}
            >
              {loading ? (
                <>
                  <LoadingSpinner />
                  Connecting...
                </>
              ) : (
                mode === 'host' ? 'Create Lobby' : 'Join Lobby'
              )}
            </button>
          </div>
        </form>
      </div>
    </TerminalFrame>
  );
}

function LoadingSpinner() {
  return (
    <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  );
}