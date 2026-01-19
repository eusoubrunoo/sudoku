
import React, { useState, useEffect, useCallback } from 'react';
import { 
  Trophy, 
  RotateCcw, 
  Lightbulb, 
  Pause, 
  Play, 
  Settings2, 
  ChevronDown,
  BrainCircuit,
  XCircle,
  Clock
} from 'lucide-react';
import { Difficulty, GameState, Board, CellValue, Hint } from './types';
import { generatePuzzle, checkIsCompleted, createEmptyBoard } from './logic/sudoku';
import { getAIHint } from './services/geminiService';

const App: React.FC = () => {
  const [game, setGame] = useState<GameState>({
    board: createEmptyBoard(),
    initialBoard: createEmptyBoard(),
    solution: createEmptyBoard(),
    difficulty: Difficulty.MEDIUM,
    mistakes: 0,
    time: 0,
    isPaused: false,
    isWon: false,
    selectedCell: null,
  });

  const [hint, setHint] = useState<Hint | null>(null);
  const [isGettingHint, setIsGettingHint] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Initialize game
  const startNewGame = useCallback((diff: Difficulty = game.difficulty) => {
    const { board, solution } = generatePuzzle(diff);
    setGame(prev => ({
      ...prev,
      board: board.map(r => [...r]),
      initialBoard: board.map(r => [...r]),
      solution,
      difficulty: diff,
      mistakes: 0,
      time: 0,
      isPaused: false,
      isWon: false,
      selectedCell: null,
    }));
    setHint(null);
  }, [game.difficulty]);

  useEffect(() => {
    startNewGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Timer logic
  useEffect(() => {
    let interval: any;
    if (!game.isPaused && !game.isWon) {
      interval = setInterval(() => {
        setGame(prev => ({ ...prev, time: prev.time + 1 }));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [game.isPaused, game.isWon]);

  const handleCellClick = (r: number, c: number) => {
    if (game.isPaused || game.isWon) return;
    setGame(prev => ({ ...prev, selectedCell: [r, c] }));
  };

  const handleNumberInput = (num: number) => {
    if (!game.selectedCell || game.isPaused || game.isWon) return;
    const [r, c] = game.selectedCell;
    
    // Can't edit initial numbers
    if (game.initialBoard[r][c] !== null) return;

    const correctValue = game.solution[r][c];
    
    if (num === correctValue) {
      const newBoard = game.board.map(row => [...row]);
      newBoard[r][c] = num;
      const won = checkIsCompleted(newBoard, game.solution);
      setGame(prev => ({ 
        ...prev, 
        board: newBoard,
        isWon: won
      }));
      setHint(null);
    } else {
      setGame(prev => ({ ...prev, mistakes: prev.mistakes + 1 }));
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const fetchHint = async () => {
    if (isGettingHint || game.isPaused || game.isWon) return;
    setIsGettingHint(true);
    const aiHint = await getAIHint(game.board, game.selectedCell);
    setHint(aiHint);
    setIsGettingHint(false);
  };

  const isSelected = (r: number, c: number) => 
    game.selectedCell?.[0] === r && game.selectedCell?.[1] === c;

  const isSameRegion = (r: number, c: number) => {
    if (!game.selectedCell) return false;
    const [sr, sc] = game.selectedCell;
    // Same row or col
    if (r === sr || c === sc) return true;
    // Same 3x3 block
    const blockR = Math.floor(r / 3);
    const blockC = Math.floor(c / 3);
    const sBlockR = Math.floor(sr / 3);
    const sBlockC = Math.floor(sc / 3);
    return blockR === sBlockR && blockC === sBlockC;
  };

  const isRelatedValue = (val: CellValue) => {
    if (!game.selectedCell || val === null) return false;
    const [sr, sc] = game.selectedCell;
    return val === game.board[sr][sc];
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-12">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10 px-4 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-600 p-2 rounded-lg text-white">
            <BrainCircuit size={24} />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-800">Sudoku Master <span className="text-indigo-600">AI</span></h1>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-4 text-sm font-medium text-slate-500">
            <div className="flex items-center gap-1">
              <XCircle size={16} className="text-red-500" />
              <span>Erros: {game.mistakes}/3</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock size={16} className="text-indigo-500" />
              <span>{formatTime(game.time)}</span>
            </div>
          </div>
          <button 
            onClick={() => setShowSettings(!showSettings)}
            className="p-2 hover:bg-slate-100 rounded-full transition-colors relative"
          >
            <Settings2 size={22} className="text-slate-600" />
            {showSettings && (
              <div className="absolute right-0 mt-2 w-48 bg-white border rounded-xl shadow-xl overflow-hidden z-20">
                {Object.values(Difficulty).map(d => (
                  <button
                    key={d}
                    onClick={() => {
                      startNewGame(d);
                      setShowSettings(false);
                    }}
                    className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors ${game.difficulty === d ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-slate-600'}`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            )}
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 mt-6 lg:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Sudoku Grid Container */}
        <div className="lg:col-span-7 flex flex-col items-center">
          
          <div className="sm:hidden w-full flex justify-between mb-4 text-sm font-medium">
             <div className="flex items-center gap-1 bg-white px-3 py-1.5 rounded-full border">
                <XCircle size={14} className="text-red-500" />
                <span>Erros: {game.mistakes}</span>
              </div>
              <div className="flex items-center gap-1 bg-white px-3 py-1.5 rounded-full border">
                <Clock size={14} className="text-indigo-500" />
                <span>{formatTime(game.time)}</span>
              </div>
          </div>

          {/* The Grid */}
          <div className="relative aspect-square w-full max-w-[500px] bg-white rounded-2xl shadow-2xl border-4 border-slate-800 overflow-hidden select-none">
            <div className="grid grid-cols-9 h-full">
              {game.board.map((row, rIdx) => 
                row.map((val, cIdx) => {
                  const selected = isSelected(rIdx, cIdx);
                  const highlight = isSameRegion(rIdx, cIdx);
                  const isInitial = game.initialBoard[rIdx][cIdx] !== null;
                  const isHinted = hint?.row === rIdx && hint?.col === cIdx;
                  const related = isRelatedValue(val);

                  let bgClass = "bg-white";
                  if (selected) bgClass = "bg-indigo-600 text-white";
                  else if (isHinted) bgClass = "bg-amber-100";
                  else if (highlight) bgClass = "bg-slate-100";
                  else if (related) bgClass = "bg-indigo-50";

                  const borderR = (cIdx + 1) % 3 === 0 && cIdx !== 8 ? "border-r-4 border-r-slate-800" : "border-r border-slate-200";
                  const borderB = (rIdx + 1) % 3 === 0 && rIdx !== 8 ? "border-b-4 border-b-slate-800" : "border-b border-slate-200";

                  return (
                    <div
                      key={`${rIdx}-${cIdx}`}
                      onClick={() => handleCellClick(rIdx, cIdx)}
                      className={`
                        flex items-center justify-center text-xl sm:text-2xl font-semibold cursor-pointer
                        transition-all duration-150
                        ${bgClass} ${borderR} ${borderB}
                        ${isInitial ? "text-slate-800" : (selected ? "text-white" : "text-indigo-600")}
                      `}
                    >
                      {val || ""}
                    </div>
                  );
                })
              )}
            </div>

            {/* Overlay for Win/Pause */}
            {(game.isWon || game.isPaused) && (
              <div className="absolute inset-0 z-10 bg-white/90 backdrop-blur-sm flex flex-col items-center justify-center p-8 text-center">
                {game.isWon ? (
                  <>
                    <div className="bg-amber-100 p-6 rounded-full text-amber-600 mb-6 animate-bounce">
                      <Trophy size={64} />
                    </div>
                    <h2 className="text-4xl font-black text-slate-800 mb-2">Vitória!</h2>
                    <p className="text-slate-500 mb-8 font-medium">Você completou o Sudoku {game.difficulty} em {formatTime(game.time)}!</p>
                    <button 
                      onClick={() => startNewGame()}
                      className="bg-indigo-600 text-white px-8 py-4 rounded-2xl font-bold shadow-lg hover:bg-indigo-700 transition-all flex items-center gap-2"
                    >
                      Jogar Novamente
                    </button>
                  </>
                ) : (
                  <>
                    <h2 className="text-3xl font-black text-slate-800 mb-6">Jogo Pausado</h2>
                    <button 
                      onClick={() => setGame(prev => ({ ...prev, isPaused: false }))}
                      className="bg-indigo-600 text-white px-10 py-4 rounded-2xl font-bold shadow-lg hover:bg-indigo-700 transition-all flex items-center gap-2"
                    >
                      <Play size={20} /> Retomar
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Controls */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          
          {/* Action Buttons */}
          <div className="grid grid-cols-4 gap-2">
            <button 
              onClick={() => startNewGame()}
              className="flex flex-col items-center gap-1 p-3 bg-white border rounded-xl hover:bg-slate-50 transition-colors shadow-sm"
              title="Novo Jogo"
            >
              <RotateCcw size={20} className="text-indigo-600" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Novo</span>
            </button>
            <button 
              onClick={() => setGame(prev => ({ ...prev, isPaused: !prev.isPaused }))}
              className="flex flex-col items-center gap-1 p-3 bg-white border rounded-xl hover:bg-slate-50 transition-colors shadow-sm"
            >
              {game.isPaused ? <Play size={20} className="text-green-600" /> : <Pause size={20} className="text-slate-600" />}
              <span className="text-[10px] font-bold uppercase tracking-wider">{game.isPaused ? 'Resumir' : 'Pausar'}</span>
            </button>
            <button 
              onClick={() => setGame(prev => ({ 
                ...prev, 
                board: prev.board.map((row, r) => row.map((v, c) => prev.initialBoard[r][c] === null && !isSelected(r, c) ? null : v)),
                selectedCell: prev.selectedCell
              }))}
              className="flex flex-col items-center gap-1 p-3 bg-white border rounded-xl hover:bg-slate-50 transition-colors shadow-sm"
            >
              <XCircle size={20} className="text-red-500" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Limpar</span>
            </button>
            <button 
              onClick={fetchHint}
              disabled={isGettingHint}
              className={`flex flex-col items-center gap-1 p-3 border rounded-xl transition-all shadow-sm ${isGettingHint ? 'bg-slate-100 opacity-50' : 'bg-amber-50 border-amber-200 hover:bg-amber-100'}`}
            >
              <Lightbulb size={20} className="text-amber-600" />
              <span className="text-[10px] font-bold uppercase tracking-wider">{isGettingHint ? '...' : 'Dica'}</span>
            </button>
          </div>

          {/* Number Pad */}
          <div className="bg-white p-6 rounded-2xl shadow-xl border">
            <h3 className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-4">Teclado Numérico</h3>
            <div className="grid grid-cols-3 gap-3">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                <button
                  key={num}
                  onClick={() => handleNumberInput(num)}
                  className="h-14 sm:h-16 text-2xl font-bold rounded-xl border-2 border-slate-100 hover:border-indigo-600 hover:bg-indigo-50 hover:text-indigo-600 transition-all text-slate-700"
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          {/* AI Insight Section */}
          <div className={`transition-all duration-300 transform ${hint ? 'scale-100 opacity-100' : 'scale-95 opacity-50'}`}>
            <div className="bg-indigo-900 text-white p-6 rounded-2xl shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <BrainCircuit size={80} />
              </div>
              <div className="flex items-center gap-2 mb-3">
                <BrainCircuit size={20} className="text-indigo-300" />
                <h3 className="text-sm font-bold uppercase tracking-widest text-indigo-200">Insights da IA Gemini</h3>
              </div>
              {hint ? (
                <div className="space-y-3 relative z-10">
                  <p className="text-lg font-medium leading-tight">
                    "Na Linha {hint.row + 1}, Coluna {hint.col + 1}, o número correto é <span className="text-amber-400 font-bold">{hint.value}</span>."
                  </p>
                  <p className="text-indigo-200 text-sm leading-relaxed italic">
                    {hint.explanation}
                  </p>
                  <button 
                    onClick={() => {
                      const newBoard = game.board.map(row => [...row]);
                      newBoard[hint.row][hint.col] = hint.value;
                      setGame(prev => ({ ...prev, board: newBoard, isWon: checkIsCompleted(newBoard, prev.solution) }));
                      setHint(null);
                    }}
                    className="w-full mt-2 bg-white/20 hover:bg-white/30 text-white font-bold py-2 rounded-lg transition-colors text-sm"
                  >
                    Aplicar Dica
                  </button>
                </div>
              ) : (
                <p className="text-indigo-300 text-sm">
                  {isGettingHint ? "Analisando padrões e possibilidades..." : "Clique em 'Dica' para receber uma análise estratégica da IA."}
                </p>
              )}
            </div>
          </div>

        </div>
      </main>

      {/* Confetti or Win Banner for Mobile */}
      {game.isWon && (
        <div className="fixed bottom-0 left-0 right-0 bg-amber-500 text-white py-4 px-6 flex items-center justify-between z-30 lg:hidden animate-slide-up">
           <div className="flex items-center gap-3">
             <Trophy size={24} />
             <span className="font-bold">Parabéns! Você venceu!</span>
           </div>
           <button onClick={() => startNewGame()} className="bg-white text-amber-600 px-4 py-1 rounded-full font-bold text-sm">
             Novo Jogo
           </button>
        </div>
      )}

      <footer className="mt-12 text-center text-slate-400 text-sm px-4">
        <p>© 2024 Sudoku Master AI. Powered by Gemini Flash.</p>
        <p className="mt-1">Melhore sua lógica e concentração jogando diariamente.</p>
      </footer>

      <style>{`
        @keyframes slide-up {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        .animate-slide-up {
          animation: slide-up 0.5s cubic-bezier(0.16, 1, 0.3, 1);
        }
      `}</style>
    </div>
  );
};

export default App;
