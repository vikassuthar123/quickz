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

  const labelClass = "block text-sm font-bold text-slate-700 mb-2 tracking-wide uppercase text-xs";
  const inputClass = "w-full bg-slate-50 border-2 border-slate-200 text-slate-900 p-3.5 rounded-xl focus:bg-white focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all duration-300 shadow-sm text-lg font-medium";
  
  // Highly interactive, gamified button styles
  const getSelectorStyle = (isActive) => {
    return `px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 active:scale-95 border-2 ${
      isActive 
        ? 'bg-blue-700 from-indigo-500 to-violet-500 border-transparent text-white shadow-lg shadow-indigo-500/30' 
        : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 hover:shadow-sm'
    }`;
  };

  return (
    <TerminalFrame title="New Quiz Setup">
      {/* font-sans antialiased removes the monospace look and makes text buttery smooth */}
      <div className="p-6 md:p-10 bg-white rounded-b-md shadow-2xl border-x border-b border-slate-200 text-slate-800 font-sans antialiased">
        
        {/* Modern Pill-Shaped Navigation Tabs */}
        <div className="flex p-1 bg-slate-100 rounded-xl mb-10 w-full md:w-fit shadow-inner border border-slate-200">
          <button 
            type="button" 
            onClick={() => setMode('host')}
            className={`flex-1 md:flex-none px-8 py-2.5 rounded-lg font-bold text-sm transition-all duration-300 ${
              mode === 'host' 
                ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-slate-900/5' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Host a Quiz
          </button>
          <button 
            type="button" 
            onClick={() => setMode('join')}
            className={`flex-1 md:flex-none px-8 py-2.5 rounded-lg font-bold text-sm transition-all duration-300 ${
              mode === 'join' 
                ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-slate-900/5' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Join a Quiz
          </button>
        </div>

        {/* Error Banner with softer design */}
        {error && (
          <div className="bg-rose-50 border-l-4 border-rose-500 text-rose-800 p-4 rounded-r-xl mb-8 text-sm shadow-sm flex items-center gap-3 font-medium">
            <span className="font-extrabold flex items-center justify-center bg-rose-200 rounded-full w-6 h-6 text-rose-700">!</span> 
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-10">
          
          {/* Name Input */}
          <div className="field group animate-fade-in">
            <label htmlFor="name" className={labelClass}>Your Player Name</label>
            <input
              id="name"
              type="text"
              value={name}
              maxLength={20}
              placeholder="PARTICIPATOR NAME"
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
              autoFocus
            />
          </div>

          {/* Room Code Input */}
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
                className={`${inputClass} uppercase tracking-[0.3em] font-black text-center text-2xl placeholder:text-slate-300`}
              />
            </div>
          )}

          {/* Game Settings (ONLY visible in host mode) */}
          {mode === 'host' && (
            <div className="space-y-8 animate-fade-in bg-slate-50/50 p-6 md:p-8 rounded-2xl border border-slate-100">
              
              {/* Topic Selector */}
              <div className="field">
                <label className={labelClass}>Select Topic</label>
                <div className="flex flex-wrap gap-2.5">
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
                <div className="flex flex-wrap gap-2.5">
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
                {/* Number of Questions */}
                <div className="field">
                  <label className={labelClass}>Question Count</label>
                  <div className="flex flex-wrap gap-2.5">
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

                {/* Time Per Question */}
                <div className="field">
                  <label className={labelClass}>Seconds Per Question</label>
                  <div className="flex flex-wrap gap-2.5">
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

          {/* Submit Button */}
          <div className="pt-2">
            <button 
              type="submit" 
              disabled={loading}
              className={`w-full text-center px-8 py-4.5 rounded-xl transition-all duration-300 flex items-center justify-center text-xl font-black shadow-lg active:scale-[0.98] ${
                loading 
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none' 
                  : 'bg-blue-700 from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white hover:shadow-xl hover:shadow-indigo-500/20 hover:-translate-y-1'
              }`}
            >
              {loading ? (
                <>
                  <LoadingSpinner />
                  Connecting to Server...
                </>
              ) : (
                mode === 'host' ? 'Create Quiz' : 'Join Match'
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
    <svg className="animate-spin h-6 w-6 mr-3" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  );
}