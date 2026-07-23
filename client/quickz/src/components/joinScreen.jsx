import { useState } from 'react';
import TerminalFrame from './TerminalFrame.jsx'; 

const TOPICS = ['JavaScript', 'Python', 'Data Structures & Algorithms', 'Web Development', 'SQL & Databases', 'General Programming'];
const DIFFICULTIES = ['easy', 'medium', 'hard'];

export default function JoinScreen({ onCreateRoom, onJoinRoom, busy, error }) {
  const [mode, setMode] = useState('host');
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [topic, setTopic] = useState(TOPICS[0]);
  const [difficulty, setDifficulty] = useState('medium');
  const [numQuestions, setNumQuestions] = useState(8);
  const [questionTimeSec, setQuestionTimeSec] = useState(20);

  const submit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (mode === 'host') {
      onCreateRoom({ name, settings: { topic, difficulty, numQuestions, questionTimeSec } });
    } else {
      if (!code.trim()) return;
      onJoinRoom({ name, code: code.trim().toUpperCase() });
    }
  };

  const labelClass = "block text-sm font-medium text-green-400 mb-1 font-mono";
  const inputSelectClass = "w-full bg-zinc-800 border border-zinc-700 text-zinc-100 p-3 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition duration-150";

  return (
    <TerminalFrame title="~/new-game">
      <div className="p-6 bg-zinc-950 rounded-b-md shadow-xl border-x border-b border-zinc-800 text-green-100">
        
        <div className="flex border-b border-zinc-700 mb-8 font-mono">
          <button 
            type="button" 
            onClick={() => setMode('host')}
            className={`px-6 py-3 border-b-2 font-medium transition duration-150 ${
              mode === 'host' 
                ? 'border-green-500 text-green-400' 
                : 'border-transparent text-zinc-500 hover:text-green-300'
            }`}
          >
            $ host a game
          </button>
          <button 
            type="button" 
            onClick={() => setMode('join')}
            className={`px-6 py-3 border-b-2 font-medium transition duration-150 ${
              mode === 'join' 
                ? 'border-green-500 text-green-400' 
                : 'border-transparent text-zinc-500 hover:text-green-300'
            }`}
          >
            $ join a game
          </button>
        </div>

        {error && (
          <div className="bg-red-950/50 border border-red-700 text-red-300 p-4 rounded-md mb-8 font-mono text-sm shadow-inner">
            $ error: {error}
          </div>
        )}

        <form onSubmit={submit} className="space-y-6">
          <div className="field">
            <label htmlFor="name" className={labelClass}>your name</label>
            <input
              id="name"
              type="text"
              value={name}
              maxLength={20}
              placeholder="e.g. ada_lovelace"
              onChange={(e) => setName(e.target.value)}
              className={inputSelectClass}
              autoFocus
            />
          </div>

          {mode === 'join' && (
            <div className="field">
              <label htmlFor="code" className={labelClass}>room code</label>
              <input
                id="code"
                type="text"
                value={code}
                maxLength={5}
                placeholder="X7K2P"
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                className={`${inputSelectClass} uppercase`}
                style={{ letterSpacing: '0.15em' }} // Keep this as inline style
              />
            </div>
          )}

          {mode === 'host' && (
            <>
              {/* Topic Select */}
              <div className="field">
                <label htmlFor="topic" className={labelClass}>topic</label>
                <select id="topic" value={topic} onChange={(e) => setTopic(e.target.value)} className={inputSelectClass}>
                  {TOPICS.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="field">
                  <label htmlFor="difficulty" className={labelClass}>difficulty</label>
                  <select id="difficulty" value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className={inputSelectClass}>
                    {DIFFICULTIES.map((d) => (
                      <option key={d} value={d} className="capitalize">{d}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="numQuestions" className={labelClass}># questions</label>
                  <select id="numQuestions" value={numQuestions} onChange={(e) => setNumQuestions(Number(e.target.value))} className={inputSelectClass}>
                    {[5, 8, 10, 12, 15].map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="field">
                <label htmlFor="questionTime" className={labelClass}>seconds per question</label>
                <select id="questionTime" value={questionTimeSec} onChange={(e) => setQuestionTimeSec(Number(e.target.value))} className={inputSelectClass}>
                  {[10, 15, 20, 30, 45].map((n) => (
                    <option key={n} value={n}>{n}s</option>
                  ))}
                </select>
              </div>
            </>
          )}

          <button 
            type="submit" 
            disabled={busy}
            className={`w-full font-mono text-center px-8 py-3 rounded-md transition duration-150 flex items-center justify-center ${
              busy 
                ? 'bg-zinc-700 text-zinc-400 cursor-not-allowed' 
                : 'bg-green-600 text-zinc-950 hover:bg-green-500 font-bold shadow-md'
            }`}
          >
            {busy 
              ? (
                <>
                  <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  connecting…
                </>
              )
              : mode === 'host' ? '$ create-room' : '$ join-room'}
          </button>
        </form>
      </div>
    </TerminalFrame>
  );
}