export default function TerminalFrame({ title = 'session', children }) {
  return (
    <div className="w-full max-w-3xl mx-auto rounded-lg shadow-2xl overflow-hidden bg-blue-950 border border-zinc-800 font-mono mt-8 mb-8">
      <div className="flex items-center px-4 py-3 bg-blue-900 border-b border-zinc-800">
        
        <div className="flex-1 text-center text-white text-sm font-[century gothic] tracking-wide">
          {title}
        </div>
        
        <div className="w-16"></div>
      </div>
      
      <div className="flex-1 w-full">
        {children}
      </div>
    </div>
  );
}