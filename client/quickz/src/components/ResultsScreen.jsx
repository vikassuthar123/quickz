import Leaderboard from './LeaderBoard.jsx';
import TerminalFrame from './TerminalFrame.jsx';

export default function ResultsScreen({ finalLeaderboard, selfId, isHost, roomState }) {
  const [first, second, third] = finalLeaderboard;
  const rest = finalLeaderboard.slice(3);

  return (
    <TerminalFrame title={roomState.code}>
      <div className="p-6 md:p-8 bg-white rounded-b-md shadow-xl border-x border-b border-slate-200 text-slate-800 flex flex-col items-center">
        
        <div className="text-center text-slate-400 uppercase tracking-widest text-sm font-semibold mb-2">
          RESULTS
        </div>
        <div className="text-3xl md:text-4xl font-extrabold text-indigo-600 text-center mb-12 tracking-tight">
          Final Standings
        </div>

        {finalLeaderboard.length >= 1 && (
          <div className="flex justify-center items-end gap-3 md:gap-6 mb-12 h-48 mt-8 w-full max-w-2xl">
            <PodiumSlot player={second} rank={2} />
            <PodiumSlot player={first} rank={1} highlight />
            <PodiumSlot player={third} rank={3} />
          </div>
        )}

        {rest.length > 0 && (
          <div className="mb-8 w-full max-w-2xl">
            <div className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 text-center">Runner-ups</div>
            <Leaderboard players={rest} selfId={selfId} showDelta={false} />
          </div>
        )}

        {/* <div className="mt-8 w-full max-w-2xl border-t border-slate-200 pt-8">
          {isHost ? (
            <button 
              className="w-full text-center px-8 py-4 rounded-md transition-all duration-200 flex items-center justify-center text-lg font-bold shadow-md bg-indigo-600 hover:bg-indigo-700 text-white hover:shadow-lg hover:-translate-y-0.5" 
              onClick={onPlayAgain}
            >
              Play Again
            </button>
          ) : (
            <div className="text-center text-slate-500 font-medium py-4 bg-slate-50 rounded-md border border-slate-200 flex items-center justify-center gap-3 shadow-inner">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-500"></span>
              </span>
              Waiting for host to start a new game...
            </div>
          )}
        </div> */}
      </div>
    </TerminalFrame>
  );
}

function PodiumSlot({ player, rank, highlight }) {
  if (!player) return <div className="w-24 md:w-32" />; 
  
  let colors = "border-slate-300 text-slate-600 bg-slate-100";
  let height = "h-20";
  let rankTextColors = "text-slate-500";
  
  if (rank === 1) {
    colors = "border-yellow-400 text-yellow-800 bg-gradient-to-t from-yellow-100 to-yellow-50 shadow-md z-10";
    height = "h-40";
    rankTextColors = "text-yellow-600";
  } else if (rank === 2) {
    colors = "border-slate-400 text-slate-800 bg-gradient-to-t from-slate-200 to-slate-50 shadow-sm";
    height = "h-32";
    rankTextColors = "text-slate-500";
  } else if (rank === 3) {
    colors = "border-amber-500 text-amber-900 bg-gradient-to-t from-amber-200 to-amber-50 shadow-sm";
    height = "h-24";
    rankTextColors = "text-amber-700";
  }

  return (
    <div className={`flex flex-col items-center justify-end w-28 md:w-36 rounded-t-xl border-t-4 ${colors} ${height} p-3 transition-all duration-500 relative`}>
      <div className={`font-black text-3xl md:text-5xl mb-2 opacity-90 ${rankTextColors}`}>
        {rank}
      </div>
      <div className="font-bold text-sm md:text-base truncate w-full text-center mb-1">
        {player.name}
      </div>
      <div className="text-xs md:text-sm font-semibold opacity-75">{player.score} pts</div>
    </div>
  );
}