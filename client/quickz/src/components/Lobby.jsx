import TerminalFrame from './TerminalFrame.jsx';

export default function Lobby({ roomState, selfId, isHost, onStart, starting }) {
  const players = roomState.players;

  return (
    <TerminalFrame title={`~/room/${roomState.code}`}>
      <div className="p-6 bg-zinc-950 rounded-b-md shadow-xl border-x border-b border-zinc-800 text-zinc-100 font-mono">
        
        {/* Room Code Section */}
        <div className="text-center mb-8">
          <div className="text-zinc-400 text-sm mb-2 uppercase tracking-widest">share this code</div>
          <div className="text-4xl md:text-5xl font-bold tracking-[0.2em] text-green-400 bg-zinc-900 border border-zinc-800 py-4 px-8 rounded-md inline-block shadow-inner select-all">
            {roomState.code}
          </div>
        </div>

        {/* Quiz Meta Settings */}
        <div className="flex flex-wrap justify-center items-center gap-3 md:gap-4 text-xs md:text-sm text-zinc-400 mb-8 bg-zinc-900/50 p-3 rounded-md border border-zinc-800/50">
          <span className="text-green-300/70">{roomState.settings.topic}</span>
          <span className="text-zinc-700">•</span>
          <span className="capitalize text-green-300/70">{roomState.settings.difficulty}</span>
          <span className="text-zinc-700">•</span>
          <span className="text-green-300/70">{roomState.settings.numQuestions} questions</span>
          <span className="text-zinc-700">•</span>
          <span className="text-green-300/70">{roomState.settings.questionTimeSec}s/question</span>
        </div>

        {/* Commit Log / Player List */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-md p-4 mb-8 min-h-[160px] shadow-inner overflow-y-auto max-h-[300px]">
          {players.map((p, i) => (
            <div className="flex items-center gap-3 py-2 border-b border-zinc-800/50 last:border-0" key={p.id}>
              <span className="text-zinc-500 font-bold">
                #{ (i + 1).toString().padStart(2, '0') }
              </span>
              <span className="flex-1 text-zinc-300">
                <span className={p.id === selfId ? 'text-green-400 font-bold' : ''}>
                  {p.name}
                </span>
                {' '}joined the lobby
              </span>
              {p.id === roomState.hostId && (
                <span className="text-xs bg-zinc-800 text-zinc-400 px-2 py-1 rounded-sm uppercase tracking-wider border border-zinc-700">
                  host
                </span>
              )}
            </div>
          ))}
          
          {/* Empty State */}
          {players.length === 0 && (
            <div className="text-zinc-500 italic text-center mt-4 animate-pulse">
              waiting for players…
            </div>
          )}
        </div>

        {/* Actions */}
        {isHost ? (
          <button 
            className={`w-full font-mono text-center px-8 py-4 rounded-md transition duration-150 flex items-center justify-center ${
              starting 
                ? 'bg-zinc-700 text-zinc-400 cursor-not-allowed' 
                : 'bg-green-600 text-zinc-950 hover:bg-green-500 font-bold shadow-md'
            }`}
            onClick={onStart} 
            disabled={starting}
          >
            {starting ? (
              <>
                <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                generating questions…
              </>
            ) : (
              `$ start-game (${players.length} player${players.length === 1 ? '' : 's'})`
            )}
          </button>
        ) : (
          <div className="text-center text-zinc-400 italic py-4 bg-zinc-900 rounded-md border border-zinc-800 flex items-center justify-center gap-3">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </span>
            waiting for the host to start the game…
          </div>
        )}
      </div>
    </TerminalFrame>
  );
}