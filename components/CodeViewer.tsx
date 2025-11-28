import React, { useEffect, useRef, useState } from 'react';
import { ZoomIn, ZoomOut, Edit2, RotateCcw } from 'lucide-react';

interface CodeViewerProps {
  code: string;
  activeLine: number | null;
  onCodeChange: (newCode: string) => void;
  onReset: () => void;
}

export const CodeViewer: React.FC<CodeViewerProps> = ({ code, activeLine, onCodeChange, onReset }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const [fontSize, setFontSize] = useState<number>(14);
  const [isEditing, setIsEditing] = useState<boolean>(false);

  // Sync scroll between textarea and pre
  const handleScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    if (preRef.current) {
      preRef.current.scrollTop = e.currentTarget.scrollTop;
      preRef.current.scrollLeft = e.currentTarget.scrollLeft;
    }
  };

  // Auto-scroll to active line if not editing
  useEffect(() => {
    if (activeLine && containerRef.current && !isEditing) {
      const lineHeight = fontSize * 1.5; // Approx line height
      const targetScroll = (activeLine - 1) * lineHeight;
      
      const container = containerRef.current;
      const visibleHeight = container.clientHeight;
      
      // Basic centering logic
      if (targetScroll < container.scrollTop || targetScroll > container.scrollTop + visibleHeight - 50) {
           // We can't scroll the container directly because we have a textarea inside.
           // We scroll the textarea.
           if (textareaRef.current) {
               textareaRef.current.scrollTo({
                   top: Math.max(0, targetScroll - visibleHeight / 2),
                   behavior: 'smooth'
               });
           }
      }
    }
  }, [activeLine, fontSize, isEditing]);

  const lines = code.split('\n');
  const lineCount = lines.length;

  return (
    <div className="bg-[#1e1e1e] rounded-xl shadow-lg overflow-hidden flex flex-col h-full border border-slate-700/50 ring-4 ring-slate-100">
      <div className="bg-[#252526] px-3 py-1.5 text-[11px] font-medium text-slate-400 border-b border-[#333] flex justify-between items-center select-none shrink-0">
        <div className="flex gap-1.5 items-center">
            <div className="flex gap-1.5 mr-2">
                <div className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-[#27c93f]"></div>
            </div>
            <span>main.cpp</span>
            {isEditing && <span className="text-amber-500 ml-2 flex items-center gap-1 text-[10px]"><Edit2 size={10} /> Editable</span>}
        </div>
        
        <div className="flex items-center gap-2">
            <button
                onClick={onReset}
                className="hover:text-white transition-colors"
                title="Reset Code"
            >
                <RotateCcw size={12} />
            </button>
            <div className="w-px h-3 bg-[#444]"></div>
            {/* Font Size Controls */}
            <div className="flex items-center bg-[#333] rounded px-1">
                <button 
                    onClick={() => setFontSize(Math.max(10, fontSize - 1))}
                    className="p-1 hover:text-white transition-colors"
                    title="Zoom Out"
                >
                    <ZoomOut size={12} />
                </button>
                <span className="text-[10px] min-w-[20px] text-center select-none">{fontSize}</span>
                <button 
                    onClick={() => setFontSize(Math.min(24, fontSize + 1))}
                    className="p-1 hover:text-white transition-colors"
                    title="Zoom In"
                >
                    <ZoomIn size={12} />
                </button>
            </div>
        </div>
      </div>
      
      <div 
        ref={containerRef}
        className="relative flex-1 overflow-hidden" 
        style={{ fontSize: `${fontSize}px` }}
      >
        {/* Line Numbers */}
        <div 
            className="absolute left-0 top-0 bottom-0 bg-[#1e1e1e] border-r border-[#333] flex flex-col items-end py-4 select-none z-10"
            style={{ 
                width: `${fontSize * 3}px`,
                transform: `translateY(-${textareaRef.current?.scrollTop || 0}px)` 
            }}
        >
            {Array.from({ length: Math.max(lineCount, 15) }).map((_, i) => {
                const ln = i + 1;
                const isActive = ln === activeLine;
                return (
                    <div 
                        key={i} 
                        className={`pr-2 w-full text-right leading-relaxed ${isActive ? 'text-[#c6c6c6] font-bold bg-[#37373d]/80' : 'text-[#6e7681]'}`}
                        style={{ height: `${fontSize * 1.5}px` }} // Assuming 1.5 line-height
                    >
                        {ln}
                    </div>
                );
            })}
        </div>

        {/* Editor Area */}
        <div className="absolute inset-0" style={{ left: `${fontSize * 3}px` }}>
            {/* Syntax Highlighted Layer (Background) */}
            <pre
                ref={preRef}
                className="absolute inset-0 p-4 font-[Consolas,Monaco,monospace] whitespace-pre overflow-hidden pointer-events-none leading-relaxed"
                style={{ lineHeight: '1.5', tabSize: 4 }}
            >
                {lines.map((line, i) => (
                    <div key={i} className={`${(i + 1) === activeLine ? 'bg-[#37373d]/60 w-full inline-block' : ''}`}>
                        <span className="text-[#d4d4d4]">{line || '\n'}</span>
                    </div>
                ))}
            </pre>

            {/* Editable Layer (Foreground) */}
            <textarea
                ref={textareaRef}
                value={code}
                onChange={(e) => {
                    onCodeChange(e.target.value);
                    setIsEditing(true);
                }}
                onScroll={handleScroll}
                spellCheck={false}
                className="absolute inset-0 w-full h-full p-4 font-[Consolas,Monaco,monospace] whitespace-pre bg-transparent text-transparent caret-white resize-none outline-none leading-relaxed custom-scrollbar"
                style={{ lineHeight: '1.5', tabSize: 4 }}
            />
        </div>
      </div>
    </div>
  );
};