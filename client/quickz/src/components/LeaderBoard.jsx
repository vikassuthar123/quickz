export default function Leaderboard({ players, selfId, showDelta = true }) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm text-sm">
      {players.map((p) => {
        const delta = (p.prevRank ?? p.rank) - p.rank; 
        
        let rankStyle = "text-slate-500 font-medium";
        let rankBg = "bg-slate-100";
        if (p.rank === 1) {
            rankStyle = "text-yellow-700 font-bold";
            rankBg = "bg-yellow-100 ring-2 ring-yellow-400";
        } else if (p.rank === 2) {
            rankStyle = "text-slate-700 font-bold";
            rankBg = "bg-slate-200 ring-2 ring-slate-400";
        } else if (p.rank === 3) {
            rankStyle = "text-amber-800 font-bold";
            rankBg = "bg-amber-200 ring-2 ring-amber-500";
        }

        const isMe = p.id === selfId;
        const rowBg = isMe 
          ? "bg-indigo-50/50 border-l-4 border-indigo-500" 
          : "bg-transparent border-l-4 border-transparent";

        return (
          <div 
            className={`flex items-center px-4 py-3 border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors ${rowBg}`} 
            key={p.id}
          >
            {/* Rank Badge */}
            <div className="w-12 flex justify-start mr-2">
               <span className={`flex items-center justify-center w-8 h-8 rounded-full ${rankBg} ${rankStyle}`}>
                 {p.rank}
               </span>
            </div>
            
            {/* Player Info */}
            <div className="flex-1 flex items-center gap-2 overflow-hidden pr-2">
              <span className={`truncate text-base ${isMe ? 'text-indigo-700 font-bold' : 'text-slate-700 font-medium'}`}>
                {p.name} {isMe && <span className="text-xs font-normal text-indigo-400 ml-2">(You)</span>}
              </span>
              
              {!p.connected && (
                <span 
                  className="flex-shrink-0 h-2 w-2 rounded-full bg-red-400" 
                  title="disconnected" 
                />
              )}
              
              {p.streak >= 2 && (
                <span className="flex-shrink-0 bg-orange-100 text-orange-600 border border-orange-200 px-2 py-0.5 rounded-full text-xs font-bold whitespace-nowrap shadow-sm">
                  🔥 {p.streak}
                </span>
              )}
            </div>

         
            {showDelta && (
              <div className="w-12 text-center mx-2 text-xs font-bold">
                {delta > 0 ? (
                  <span className="text-emerald-500">▲ {delta}</span>
                ) : delta < 0 ? (
                  <span className="text-rose-500">▼ {Math.abs(delta)}</span>
                ) : (
                  <span className="text-slate-300">—</span>
                )}
              </div>
            )}

            {/* Score */}
            <span className="text-right w-20 text-indigo-600 font-bold text-base">
              {p.score}
            </span>
          </div>
        );
      })}
    </div>
  );
}