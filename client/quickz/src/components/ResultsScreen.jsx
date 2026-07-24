import Leaderboard from './LeaderBoard.jsx';
import TerminalFrame from './TerminalFrame.jsx';


export default function ResultsScreen({ finalLeaderboard, selfId, isHost, onPlayAgain, roomState }) {
  const [first, second, third] = finalLeaderboard;
  const rest = finalLeaderboard.slice(3);

  return (
    <TerminalFrame title={`~/room/${roomState.code}/final`}>
      <div className="p-6 bg-zinc-950 rounded-b-md shadow-xl border-x border-b border-zinc-800 text-zinc-100 font-mono">
        <div className="text-center text-zinc-500 uppercase tracking-widest text-sm mb-2">
          game over
        </div>
        <div className="text-2xl md:text-3xl font-bold text-green-400 text-center mb-10">
          final standings
        </div>

        {finalLeaderboard.length >= 1 && (
          <div className="flex justify-center items-end gap-2 md:gap-4 mb-10 h-40 mt-8">
            <PodiumSlot player={second} rank={2} />
            <PodiumSlot player={first} rank={1} highlight />
            <PodiumSlot player={third} rank={3} />
          </div>
        )}

        {rest.length > 0 && (
          <div className="mb-8">
            <Leaderboard players={rest} selfId={selfId} showDelta={false} />
          </div>
        )}

        <div className="mt-6">
          {isHost ? (
            <button 
              className="w-full font-mono text-center px-8 py-4 rounded-md transition duration-150 flex items-center justify-center bg-green-600 text-zinc-950 hover:bg-green-500 font-bold shadow-md" 
              onClick={onPlayAgain}
            >
              $ play-again
            </button>
          ) : (
            <div className="text-center text-zinc-400 italic py-4 bg-zinc-900 rounded-md border border-zinc-800 flex items-center justify-center gap-3 animate-pulse">
              waiting for host to start a new game…
            </div>
          )}
        </div>
      </div>
    </TerminalFrame>
  );
}

function PodiumSlot({ player, rank, highlight }) {
  if (!player) return <div className="w-24 md:w-32" />; 
  
  let colors = "border-zinc-700 text-zinc-400 bg-zinc-900/50";
  let height = "h-16";
  
  if (rank === 1) {
    colors = "border-yellow-400 text-yellow-400 bg-yellow-400/10 shadow-[0_0_15px_rgba(250,204,21,0.1)]";
    height = "h-32";
  } else if (rank === 2) {
    colors = "border-zinc-300 text-zinc-300 bg-zinc-300/10";
    height = "h-24";
  } else if (rank === 3) {
    colors = "border-amber-600 text-amber-600 bg-amber-600/10";
    height = "h-20";
  }

  return (
    <div className={`flex flex-col items-center justify-end w-24 md:w-32 rounded-t-md border-t-4 ${colors} ${height} p-2 transition-all duration-500`}>
      <div className="font-bold text-lg md:text-xl mb-1">#{rank}</div>
      <div className="text-zinc-200 font-semibold text-sm truncate w-full text-center mb-1">
        {player.name}
      </div>
      <div className="text-xs opacity-80">{player.score} pts</div>
    </div>
  );
}