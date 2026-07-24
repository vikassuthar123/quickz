import TerminalFrame from './TerminalFrame.jsx';

const TOPICS = ['JavaScript', 'Python', 'Data Structures & Algorithms', 'Web Development', 'SQL & Databases', 'General Programming'];
const DIFFICULTIES = ['easy', 'medium', 'hard'];
const QUESTION_COUNTS = [5, 8, 10, 12, 15];
const TIME_OPTIONS = [10, 15, 20, 30, 45];

export default function Lobby({ roomState, selfId, isHost, onStart, starting, onUpdateSettings }) {
  const players = roomState.players;
  const settings = roomState.settings;

  const handleSettingChange = (key, value) => {
    if (onUpdateSettings) {
      onUpdateSettings({ ...settings, [key]: value });
    }
  };

  const getSelectorStyle = (isActive) => {
    return `px-4 py-2 rounded-xl text-sm font-bold transition-all duration-300 active:scale-95 border-2 ${
      isActive 
        ? 'bg-blue-600 from-indigo-500 to-violet-500 border-transparent text-white shadow-lg shadow-indigo-500/30' 
        : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 hover:shadow-sm'
    }`;
  };

  return (
    <TerminalFrame title={`Lobby`}>
      <div className="p-6 md:p-10 bg-white rounded-b-md shadow-2xl border-x border-b border-slate-200 text-slate-800 font-sans antialiased flex flex-col">
        
        <div className="text-center mb-10">
          <div className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-3">Share this Room Code</div>
          <div className="text-5xl md:text-6xl font-black tracking-[0.2em] text-indigo-600 bg-indigo-50/50 border-2 border-indigo-100 py-6 px-10 rounded-3xl inline-block shadow-inner select-all">
            {roomState.code}
          </div>
        </div>

        {/* Quiz Meta Settings */}
        {isHost ? (
          <div className="mb-10 space-y-6 bg-slate-50 p-6 md:p-8 rounded-2xl border border-slate-200 shadow-sm animate-fade-in">
            <div className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-2">Configure Game Settings</div>
            
            {/* Topic Grid */}
            <div className="flex flex-wrap gap-2.5">
              {TOPICS.map(t => (
                <button key={t} onClick={() => handleSettingChange('topic', t)} className={getSelectorStyle(settings.topic === t)}>
                  {t}
                </button>
              ))}
            </div>

            {/* Difficulty, Question Count, and Time Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-slate-200">
              <div className="flex flex-wrap gap-2.5">
                {DIFFICULTIES.map(d => (
                  <button key={d} onClick={() => handleSettingChange('difficulty', d)} className={getSelectorStyle(settings.difficulty === d)}>
                    {d}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2.5">
                {QUESTION_COUNTS.map(n => (
                  <button key={n} onClick={() => handleSettingChange('numQuestions', n)} className={getSelectorStyle(settings.numQuestions === n)}>
                    {n} Qs
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2.5">
                {TIME_OPTIONS.map(t => (
                  <button key={t} onClick={() => handleSettingChange('questionTimeSec', t)} className={getSelectorStyle(settings.questionTimeSec === t)}>
                    {t}s
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap justify-center items-center gap-3 md:gap-4 text-sm font-semibold text-slate-500 mb-10 bg-slate-50 p-4 rounded-xl border border-slate-200 shadow-inner animate-fade-in">
            <span className="text-indigo-600">{settings.topic}</span>
            <span className="text-slate-300">•</span>
            <span className="capitalize text-indigo-600">{settings.difficulty}</span>
            <span className="text-slate-300">•</span>
            <span className="text-indigo-600">{settings.numQuestions} Questions</span>
            <span className="text-slate-300">•</span>
            <span className="text-indigo-600">{settings.questionTimeSec}s / Q</span>
          </div>
        )}

        {/* Player List */}
        <div className="bg-white border-2 border-slate-100 rounded-2xl p-4 mb-10 min-h-[160px] shadow-sm overflow-y-auto max-h-[300px]">
          <div className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-4 px-2">Players in Lobby ({players.length})</div>
          {players.map((p, i) => (
            <div className="flex items-center gap-4 py-3 px-4 border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors rounded-lg" key={p.id}>
              <span className="text-slate-300 font-bold w-6 text-right">
                {i + 1}
              </span>
              <span className="flex-1 text-slate-600 font-medium">
                <span className={p.id === selfId ? 'text-indigo-600 font-extrabold text-lg' : 'text-lg'}>
                  {p.name}
                </span>
                {p.id === selfId && <span className="text-indigo-400 text-sm ml-2 font-normal">(You)</span>}
              </span>
              {p.id === roomState.hostId && (
                <span className="text-xs bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full font-bold uppercase tracking-wider border border-indigo-200">
                  Host
                </span>
              )}
            </div>
          ))}
          
          {/* Empty State */}
          {players.length === 0 && (
            <div className="text-slate-400 italic text-center mt-6 font-medium animate-pulse">
              Waiting for players to join...
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="mt-auto">
          {isHost ? (
            <button 
              className={`w-full text-center px-8 py-5 rounded-xl transition-all duration-300 flex items-center justify-center text-xl font-black shadow-lg active:scale-[0.98] ${
                starting 
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none' 
                  : 'bg-blue-600 from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white hover:shadow-xl hover:shadow-indigo-500/20 hover:-translate-y-1'
              }`}
              onClick={onStart} 
              disabled={starting}
            >
              {starting ? (
                <>
                  <LoadingSpinner />
                  Generating AI Questions...
                </>
              ) : (
                `Start Quiz (${players.length} Player${players.length === 1 ? '' : 's'})`
              )}
            </button>
          ) : (
            <div className="text-center text-slate-500 font-medium py-5 bg-slate-50 rounded-xl border-2 border-slate-100 flex items-center justify-center gap-3 shadow-inner text-lg">
              <span className="relative flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-indigo-500"></span>
              </span>
              Waiting for the host to start the quiz...
            </div>
          )}
        </div>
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