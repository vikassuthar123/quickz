export default function Leaderboard({ players, selfId, showDelta = true }) {
  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded-md overflow-hidden shadow-inner font-mono text-sm">
      {players.map((p) => {
        const delta = (p.prevRank ?? p.rank) - p.rank; 
        
        let rankColor = "text-zinc-500";
        if (p.rank === 1) rankColor = "text-yellow-400 font-bold";
        else if (p.rank === 2) rankColor = "text-zinc-300 font-bold";
        else if (p.rank === 3) rankColor = "text-amber-600 font-bold";

        const isMe = p.id === selfId;
        const rowBg = isMe 
          ? "bg-zinc-900 border-l-2 border-green-500" 
          : "bg-transparent border-l-2 border-transparent";

        return (
          <div 
            className={`flex items-center px-4 py-3 border-b border-zinc-800/50 last:border-0 hover:bg-zinc-900/50 transition-colors ${rowBg}`} 
            key={p.id}
          >
            <span className={`w-8 ${rankColor}`}>#{p.rank}</span>
            
            <div className="flex-1 flex items-center gap-2 overflow-hidden pr-2">
              <span className={`truncate ${isMe ? 'text-green-400 font-bold' : 'text-zinc-300'}`}>
                {p.name}
              </span>
              
              {!p.connected && (
                <span 
                  className="flex-shrink-0 h-2 w-2 rounded-full bg-red-500" 
                  title="disconnected" 
                />
              )}
              
              {p.streak >= 2 && (
                <span className="flex-shrink-0 bg-amber-500/10 text-amber-400 border border-amber-500/20 px-1.5 py-0.5 rounded text-xs whitespace-nowrap">
                   {p.streak}
                </span>
              )}
            </div>

            {showDelta && (
              <div className="w-12 text-center mx-2 text-xs font-bold">
                {delta > 0 ? (
                  <span className="text-green-400">▲ {delta}</span>
                ) : delta < 0 ? (
                  <span className="text-red-400">▼ {Math.abs(delta)}</span>
                ) : (
                  <span className="text-zinc-600">—</span>
                )}
              </div>
            )}

            <span className="text-right w-16 text-green-300 font-bold">
              {p.score}
            </span>
          </div>
        );
      })}
    </div>
  );
}