

export default function TerminalFrame({ title, children }) {
  return (
    <div className="w-full mt-2 mx-auto max-h-[87vh] flex flex-col  rounded-2xl overflow-hidden bg-white border border-2 border-slate-200">
     <div className="bg-slate-700 px-4 py-3 border-b border-slate-700 flex items-center justify-between shrink-0">
       
        
        <div className="text-slate-500 font-bold text-sm tracking-wide bg-white px-4 py-1 rounded-full shadow-sm border border-slate-200/60">
          {title}
        </div>
        
        <div className="w-14"></div>
      </div>
<div className="flex-1 overflow-y-auto bg-slate-50 relative">
        {children}
      </div>
      
    </div>
  );
}