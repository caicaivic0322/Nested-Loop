import React from 'react';
import { VariableState, ArrayMemoryItem } from '../types';
import { Cpu, Box, Hash } from 'lucide-react';

interface MemoryVisualizerProps {
  variables: VariableState[];
  memoryGrid?: { rows: number; cols: number; data: ArrayMemoryItem[] };
}

export const MemoryVisualizer: React.FC<MemoryVisualizerProps> = ({ variables, memoryGrid }) => {
  return (
    <div className="flex flex-col gap-4 w-full">
      
      {/* Variable Stack */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-slate-50 px-3 py-1.5 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-slate-700 font-bold text-[11px] uppercase tracking-wider">
                <Hash size={12} className="text-blue-500" />
                <span>变量</span>
            </div>
            <span className="text-[9px] text-slate-400 font-mono bg-slate-100 px-1.5 py-0.5 rounded-full">Stack: main()</span>
        </div>
        
        <div className="p-2">
            <div className="flex flex-col gap-2">
            {variables.map((v, i) => (
                <div 
                key={i} 
                className={`
                    relative px-3 py-2 rounded-md border transition-all duration-300 flex items-center justify-between group
                    ${v.highlight 
                        ? 'bg-amber-50 border-amber-300 shadow-sm scale-[1.01] z-10' 
                        : 'bg-white border-slate-200 hover:border-blue-300'
                    }
                `}
                >
                <div className="flex flex-col justify-center min-w-0 mr-4">
                    <div className="flex items-baseline gap-2">
                        <span className="font-mono text-[10px] text-slate-400 uppercase font-semibold w-8 text-right shrink-0">{v.type}</span>
                        <span className="font-mono text-sm font-bold text-slate-700 break-all">{v.name}</span>
                    </div>
                    {v.description && (
                        <div className="text-[10px] text-slate-400 mt-0.5 pl-10 leading-tight truncate">
                            {v.description}
                        </div>
                    )}
                </div>
                
                <div className={`font-mono text-base font-bold shrink-0 ${v.highlight ? 'text-amber-600' : 'text-slate-800'}`}>
                    {v.value}
                </div>
                </div>
            ))}
            {variables.length === 0 && (
                <div className="text-center text-slate-400 text-[10px] py-3 italic bg-slate-50 rounded border border-dashed border-slate-200">
                    无活动变量
                </div>
            )}
            </div>
        </div>
      </div>

      {/* Memory Grid / Heap View */}
      {memoryGrid ? (
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden flex flex-col">
           <div className="bg-slate-50 px-3 py-1.5 border-b border-slate-200 flex items-center justify-between">
             <div className="flex items-center gap-1.5 text-slate-700 font-bold text-[11px] uppercase tracking-wider">
                <Box size={12} className="text-purple-500" />
                <span>数组内存</span>
             </div>
             <div className="flex items-center gap-2">
                 <span className="text-[9px] text-slate-500 font-medium">维度: <span className="font-mono text-slate-700">{memoryGrid.rows}x{memoryGrid.cols}</span></span>
             </div>
          </div>
          
          <div className="p-3 bg-slate-50/50 overflow-x-auto">
            <div 
              className="grid gap-1.5 min-w-max mx-auto" 
              style={{ gridTemplateColumns: `repeat(${memoryGrid.cols}, minmax(40px, 1fr))` }}
            >
              {memoryGrid.data.map((item, idx) => (
                <div 
                  key={idx}
                  className={`
                    relative aspect-square w-10 md:w-12 p-0.5 rounded border transition-all duration-300 flex flex-col items-center justify-center
                    ${item.isAccessing 
                        ? 'border-purple-500 bg-purple-50 shadow-md scale-110 z-10' 
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }
                  `}
                >
                  <div className="absolute top-0.5 left-0.5 text-[6px] font-mono text-slate-300 select-none">
                    {item.address.slice(-4)}
                  </div>
                  
                  <div className={`font-mono font-bold text-xs md:text-sm ${item.isAccessing ? 'text-purple-700' : 'text-slate-700'}`}>
                    {item.value}
                  </div>
                  
                  <div className={`
                        mt-0.5 px-1 rounded-[2px] text-[7px] font-mono
                        ${item.isAccessing ? 'bg-purple-200 text-purple-800' : 'bg-slate-100 text-slate-400'}
                  `}>
                    {item.index}
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-2 flex items-center justify-center gap-3">
                 <div className="flex items-center gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-purple-500"></div>
                    <span className="text-[9px] text-slate-500">活动</span>
                </div>
            </div>
          </div>
        </div>
      ) : (
         <div className="bg-slate-50 rounded-lg border border-dashed border-slate-200 flex flex-col items-center justify-center py-4 text-slate-400 gap-1 opacity-60">
            <Cpu size={20} />
            <span className="text-[10px] font-medium">单一作用域</span>
         </div>
      )}
    </div>
  );
};