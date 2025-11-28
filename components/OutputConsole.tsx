import React, { useEffect, useRef } from 'react';
import { Terminal } from 'lucide-react';

interface OutputConsoleProps {
  output: string[];
}

export const OutputConsole: React.FC<OutputConsoleProps> = ({ output }) => {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [output]);

  return (
    <div className="bg-[#0f172a] rounded-xl shadow-lg border border-slate-800 flex flex-col shrink-0 min-h-[160px] max-h-[300px] md:max-h-none overflow-hidden ring-4 ring-slate-100">
      <div className="bg-[#1e293b] px-4 py-2 text-[11px] font-bold text-slate-400 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
            <Terminal size={14} className="text-emerald-500" />
            <span className="tracking-wider uppercase">控制台输出</span>
        </div>
        <div className="flex gap-1.5">
             <div className="w-2 h-2 rounded-full bg-slate-600"></div>
             <div className="w-2 h-2 rounded-full bg-slate-600"></div>
        </div>
      </div>
      <div className="p-4 font-mono text-sm overflow-y-auto flex-1 custom-scrollbar">
        {output.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center opacity-30 text-slate-400">
             <Terminal size={24} className="mb-2" />
             <span className="text-xs">准备就绪...</span>
          </div>
        ) : (
          <div className="space-y-1">
            {output.map((line, idx) => (
              <div key={idx} className="whitespace-pre-wrap text-emerald-400 leading-snug break-words border-l-2 border-transparent hover:border-slate-700 pl-1 transition-colors">
                <span className="opacity-50 mr-2 select-none text-[10px]">{'>'}</span>
                {line}
              </div>
            ))}
            <div ref={endRef} />
          </div>
        )}
      </div>
    </div>
  );
};