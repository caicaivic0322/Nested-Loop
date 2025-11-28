import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Pause, SkipForward, RotateCcw, ChevronRight, BookOpen, Layers, Menu, X, RefreshCw } from 'lucide-react';
import { SCENARIOS } from './services/simulationService';
import { CodeViewer } from './components/CodeViewer';
import { OutputConsole } from './components/OutputConsole';
import { MemoryVisualizer } from './components/MemoryVisualizer';
import { SimulationFrame } from './types';

function App() {
  const [activeScenarioId, setActiveScenarioId] = useState<string>('basic');
  const [userCode, setUserCode] = useState<string>('');
  const [frames, setFrames] = useState<SimulationFrame[]>([]);
  const [currentFrameIdx, setCurrentFrameIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(800);
  
  // Layout State
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [rightPanelWidth, setRightPanelWidth] = useState<number>(400); // Desktop split width default
  const [isResizing, setIsResizing] = useState<boolean>(false);
  const mainContentRef = useRef<HTMLDivElement>(null);

  const scenario = SCENARIOS[activeScenarioId];

  // Initialize Code when Scenario Changes
  useEffect(() => {
    setUserCode(scenario.code);
    setCurrentFrameIdx(0);
    setIsPlaying(false);
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  }, [activeScenarioId, scenario]);

  // Generate frames whenever userCode changes
  useEffect(() => {
    try {
        const generated = scenario.generateFrames(userCode);
        setFrames(generated);
        // If current index is out of bounds after code change, clamp it
        setCurrentFrameIdx(curr => Math.min(curr, Math.max(0, generated.length - 1)));
    } catch (e) {
        console.error("Simulation generation error:", e);
        // Fallback or error state could go here
    }
  }, [userCode, scenario]);

  // Timer for Auto Play
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (isPlaying && currentFrameIdx < frames.length - 1) {
      timer = setTimeout(() => {
        setCurrentFrameIdx(prev => prev + 1);
      }, speed);
    } else if (currentFrameIdx >= frames.length - 1) {
      setIsPlaying(false);
    }
    return () => clearTimeout(timer);
  }, [isPlaying, currentFrameIdx, frames.length, speed]);

  // Resizing Logic
  const startResizing = useCallback(() => setIsResizing(true), []);
  const stopResizing = useCallback(() => setIsResizing(false), []);

  const resize = useCallback(
    (e: MouseEvent) => {
      if (isResizing && mainContentRef.current) {
        const containerRect = mainContentRef.current.getBoundingClientRect();
        // Calculate width from the right side of the container
        const newWidth = containerRect.right - e.clientX;
        
        // Clamp values (min 280px, max container width - 300px)
        const minWidth = 280;
        const maxWidth = containerRect.width - 300;
        
        if (newWidth > minWidth && newWidth < maxWidth) {
          setRightPanelWidth(newWidth);
        }
      }
    },
    [isResizing]
  );

  useEffect(() => {
    if (isResizing) {
      window.addEventListener('mousemove', resize);
      window.addEventListener('mouseup', stopResizing);
      // Prevent text selection while dragging
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
    } else {
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    }
    return () => {
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mouseup', stopResizing);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isResizing, resize, stopResizing]);


  const handleNext = () => {
    if (currentFrameIdx < frames.length - 1) {
      setCurrentFrameIdx(prev => prev + 1);
    }
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentFrameIdx(0);
  };

  const handleCodeReset = () => {
      setUserCode(scenario.code);
      handleReset();
  };

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newIndex = parseInt(e.target.value);
    setCurrentFrameIdx(newIndex);
    setIsPlaying(false); // Pause execution when user manually drags
  };

  const currentFrame = frames[currentFrameIdx] || { 
      lineId: 0, variables: [], output: [], explanation: 'Ready...' 
  };

  // Calculate progress percentage (0 to 100) based on current index
  const progressPercent = frames.length > 1 
    ? (currentFrameIdx / (frames.length - 1)) * 100 
    : 0;

  return (
    <div className="flex flex-col h-screen bg-slate-50 overflow-hidden font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-4 py-2 flex items-center justify-between shadow-sm z-30 shrink-0 h-14">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="md:hidden p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          
          <div className="bg-blue-600 p-1 rounded-md text-white shadow-blue-200 shadow-sm">
            <Layers size={18} />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-800 leading-tight">C++ 嵌套循环演示</h1>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
           <div className="hidden sm:block px-2 py-0.5 bg-slate-100 rounded-full text-[10px] font-semibold text-slate-600 border border-slate-200">
             第10章：嵌套循环
           </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden relative">
        {/* Mobile Sidebar Backdrop */}
        {isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-20 md:hidden transition-opacity"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* Sidebar Navigation */}
        <aside 
          className={`
            absolute top-0 bottom-0 left-0 z-30 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-300 shadow-xl md:shadow-none md:static md:transform-none
            ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          `}
        >
          <div className="p-3 flex-1 overflow-y-auto">
            <h2 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-2">场景示例</h2>
            <nav className="space-y-1">
              {Object.values(SCENARIOS).map((sc) => (
                <button
                  key={sc.id}
                  onClick={() => setActiveScenarioId(sc.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium flex items-center gap-3 transition-all duration-200 ${
                    activeScenarioId === sc.id 
                      ? 'bg-blue-50 text-blue-700 ring-1 ring-blue-100 shadow-sm' 
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <BookOpen size={16} className={activeScenarioId === sc.id ? 'text-blue-500' : 'text-slate-400'} />
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold truncate">{sc.title}</div>
                    <div className="text-[10px] opacity-70 truncate">{sc.description}</div>
                  </div>
                </button>
              ))}
            </nav>
          </div>
          
          <div className="p-3 bg-slate-50 border-t border-slate-100">
            <div className="text-[10px] text-slate-400 text-center">
              修改代码中的数值即可查看变化！
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <main 
          ref={mainContentRef}
          className="flex-1 flex flex-col md:flex-row overflow-hidden relative bg-slate-100"
        >
          
          {/* Left Panel: Controls & Code */}
          <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
            
            {/* Control Bar */}
            <div className="px-3 py-2 md:px-4 md:py-3 border-b border-slate-200 bg-white flex flex-wrap items-center justify-between gap-2 shrink-0">
              
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setIsPlaying(!isPlaying)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-semibold text-sm transition-all active:scale-95 ${
                    isPlaying 
                      ? 'bg-amber-100 text-amber-700 hover:bg-amber-200 ring-1 ring-amber-200' 
                      : 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm'
                  }`}
                >
                  {isPlaying ? <><Pause size={14} fill="currentColor" /> 暂停</> : <><Play size={14} fill="currentColor" /> 运行</>}
                </button>
                
                <div className="h-6 w-px bg-slate-200 mx-1"></div>

                <button 
                  onClick={handleNext}
                  disabled={isPlaying || currentFrameIdx >= frames.length - 1}
                  className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-md disabled:opacity-40 transition-colors"
                  title="单步执行"
                >
                  <SkipForward size={18} />
                </button>

                <button 
                  onClick={handleReset}
                  className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-md transition-colors"
                  title="重置模拟"
                >
                  <RotateCcw size={16} />
                </button>
              </div>

              <div className="flex items-center gap-2 bg-slate-50 px-2 py-1 rounded-full border border-slate-200">
                 <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">速度</span>
                 <input 
                      type="range" 
                      min="100" 
                      max="2000" 
                      step="100" 
                      value={2100 - speed} 
                      onChange={(e) => setSpeed(2100 - parseInt(e.target.value))}
                      className="w-16 h-1 rounded-lg appearance-none cursor-pointer bg-slate-300 accent-blue-500"
                  />
              </div>
            </div>

            {/* Status & Explanation */}
            <div className="px-3 py-2 md:px-4 bg-slate-50 border-b border-slate-200 shrink-0">
               <div className="flex items-start gap-2 mb-2">
                  <div className="bg-blue-100 text-blue-600 p-0.5 rounded shrink-0 mt-0.5">
                      <ChevronRight size={14} />
                  </div>
                  <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-2">
                         <span className="text-[10px] font-bold text-slate-500 uppercase">步骤 {currentFrameIdx + 1}/{frames.length}</span>
                      </div>
                      <p className="text-sm font-medium text-slate-800 leading-snug">{currentFrame.explanation}</p>
                  </div>
               </div>
               
               {/* Interactive Progress Bar */}
               <div className="relative h-4 w-full group flex items-center">
                  <input 
                    type="range" 
                    min="0" 
                    max={Math.max(0, frames.length - 1)} 
                    value={currentFrameIdx} 
                    onChange={handleProgressChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    disabled={frames.length === 0}
                    title="拖动以浏览时间轴"
                  />
                  
                  <div className="absolute left-0 right-0 h-1.5 bg-slate-200 rounded-full overflow-hidden pointer-events-none">
                    <div 
                      className="h-full bg-blue-500 transition-all duration-75 ease-out" 
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                  
                  <div 
                    className="absolute h-3.5 w-3.5 bg-white rounded-full shadow-md border-2 border-blue-500 pointer-events-none transition-opacity duration-200 opacity-0 group-hover:opacity-100"
                    style={{ 
                        left: `calc(${progressPercent}% - 7px)` 
                    }}
                  />
               </div>
            </div>

            {/* Code View Area - Editable */}
            <div className="flex-1 overflow-hidden p-3 md:p-4 bg-slate-100/50">
                <CodeViewer 
                    code={userCode} 
                    activeLine={currentFrame.lineId} 
                    onCodeChange={setUserCode}
                    onReset={handleCodeReset}
                />
            </div>
          </div>

          {/* Desktop Resizer Handle */}
          <div 
             className="hidden md:flex w-2 cursor-col-resize hover:bg-blue-400 active:bg-blue-600 bg-slate-200 items-center justify-center transition-colors z-20 group border-l border-r border-slate-300/50"
             onMouseDown={startResizing}
             title="拖动调整大小"
          >
             <div className="h-8 w-1 rounded-full bg-slate-400 group-hover:bg-white transition-colors" />
          </div>

          {/* Right Panel: Visualizers */}
          <div 
             className="flex flex-col border-t md:border-t-0 bg-white shrink-0 shadow-[-4px_0_15px_-3px_rgba(0,0,0,0.05)] z-10"
             style={{ 
               width: window.innerWidth >= 768 ? rightPanelWidth : '100%', 
               height: window.innerWidth < 768 ? '45vh' : 'auto' 
             }} 
          >
             <div className="flex-1 overflow-y-auto p-3 md:p-4 flex flex-col gap-4">
                <OutputConsole output={currentFrame.output} />

                <MemoryVisualizer 
                    variables={currentFrame.variables} 
                    memoryGrid={currentFrame.memoryGrid}
                />
             </div>
          </div>

        </main>
      </div>
    </div>
  );
}

export default App;