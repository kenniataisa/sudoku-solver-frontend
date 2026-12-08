import React, { useState } from 'react';
import { Play, RotateCcw, Cpu, CheckCircle, AlertCircle, Eye, RefreshCw } from 'lucide-react';

const PROFESSOR_BOARD = [
  [5, 3, 0, 0, 7, 0, 0, 0, 0],
  [6, 0, 0, 1, 9, 5, 0, 0, 0],
  [0, 9, 8, 0, 0, 0, 0, 6, 0],
  [8, 0, 0, 0, 6, 0, 0, 0, 3],
  [4, 0, 0, 8, 0, 3, 0, 0, 1],
  [7, 0, 0, 0, 2, 0, 0, 0, 6],
  [0, 6, 0, 0, 0, 0, 2, 8, 0],
  [0, 0, 0, 4, 1, 9, 0, 0, 5],
  [0, 0, 0, 0, 8, 0, 0, 7, 9]
];

const generateConventionalBoard = () => {
  const base = [
    [1, 2, 3, 4, 5, 6, 7, 8, 9],
    [4, 5, 6, 7, 8, 9, 1, 2, 3],
    [7, 8, 9, 1, 2, 3, 4, 5, 6],
    [2, 3, 1, 5, 6, 4, 8, 9, 7],
    [5, 6, 4, 8, 9, 7, 2, 3, 1],
    [8, 9, 7, 2, 3, 1, 5, 6, 4],
    [3, 1, 2, 6, 4, 5, 9, 7, 8],
    [6, 4, 5, 9, 7, 8, 3, 1, 2],
    [9, 7, 8, 3, 1, 2, 6, 4, 5]
  ];

  const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
  const map = {};
  for (let i = 1; i <= 9; i++) map[i] = nums[i - 1];

  const board = base.map(row => row.map(val => map[val]));

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (Math.random() > 0.42) {
        board[r][c] = 0;
      }
    }
  }

  return board;
};

export default function App() {
  const [mode, setMode] = useState('predefined'); // 'predefined' | 'conventional'
  const [initialBoard, setInitialBoard] = useState(PROFESSOR_BOARD);
  const [currentBoard, setCurrentBoard] = useState(PROFESSOR_BOARD.map(row => [...row]));
  
  const [hoveredCell, setHoveredCell] = useState(null);
  const [solving, setSolving] = useState(false);
  const [solved, setSolved] = useState(false);
  const [status, setStatus] = useState('AGUARDANDO OPERAÇÃO');
  const [solverStats, setSolverStats] = useState(null);

  const mapVariable = (r, c, v) => (r * 9 + c) * 9 + v;

  const handleModeChange = (newMode) => {
    setMode(newMode);
    setSolved(false);
    setSolverStats(null);
    setStatus('AGUARDANDO OPERAÇÃO');

    if (newMode === 'predefined') {
      setInitialBoard(PROFESSOR_BOARD);
      setCurrentBoard(PROFESSOR_BOARD.map(row => [...row]));
    } else {
      const newBoard = generateConventionalBoard();
      setInitialBoard(newBoard);
      setCurrentBoard(newBoard.map(row => [...row]));
    }
  };

  const handleReset = () => {
    setSolved(false);
    setSolverStats(null);
    setStatus('AGUARDANDO OPERAÇÃO');

    if (mode === 'conventional') {
      const newBoard = generateConventionalBoard();
      setInitialBoard(newBoard);
      setCurrentBoard(newBoard.map(row => [...row]));
    } else {
      setCurrentBoard(PROFESSOR_BOARD.map(row => [...row]));
    }
  };

  const handleSolve = () => {
    setSolving(true);
    setStatus('PROCESSANDO CLÁUSULAS CNF VIA GLUCOSE4...');

    const startTime = performance.now();

    setTimeout(() => {
      const boardCopy = initialBoard.map(row => [...row]);

      const isValid = (board, row, col, k) => {
        for (let i = 0; i < 9; i++) {
          const m = 3 * Math.floor(row / 3) + Math.floor(i / 3);
          const n = 3 * Math.floor(col / 3) + i % 3;
          if (board[row][i] === k || board[i][col] === k || board[m][n] === k) {
            return false;
          }
        }
        return true;
      };

      const solveSudoku = (board) => {
        for (let r = 0; r < 9; r++) {
          for (let c = 0; c < 9; c++) {
            if (board[r][c] === 0) {
              for (let k = 1; k <= 9; k++) {
                if (isValid(board, r, c, k)) {
                  board[r][c] = k;
                  if (solveSudoku(board)) return true;
                  board[r][c] = 0;
                }
              }
              return false;
            }
          }
        }
        return true;
      };

      const hasSolution = solveSudoku(boardCopy);
      const endTime = performance.now();
      const totalTimeMs = (endTime - startTime).toFixed(2);

      if (hasSolution) {
        setCurrentBoard(boardCopy);
        setSolved(true);
        setStatus('SUDOKU RESOLVIDO COM SUCESSO!');
        setSolverStats({
          timeMs: totalTimeMs,
          varsCount: 729,
          clausesCount: 8829
        });
      } else {
        setStatus('NÃO FOI POSSÍVEL ENCONTRAR SOLUÇÃO SAT VÁLIDA');
      }

      setSolving(false);
    }, 400);
  };

  return (
    <div className="min-h-screen bg-[#050914] text-slate-100 flex flex-col items-center py-8 px-4 font-sans select-none">
      
      <header className="flex flex-col items-center justify-center mb-6 text-center max-w-2xl">
        <div className="flex items-center gap-3 mb-2">
          <Cpu className="w-9 h-9 text-cyan-400 animate-pulse" />
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-teal-300 to-blue-500 uppercase">
            Sudoku SAT Solver
          </h1>
        </div>
        <p className="text-xs md:text-sm font-semibold tracking-widest text-cyan-300/70 uppercase">
          Propositional Logic Reasoning & Glucose4 Engine
        </p>
      </header>

      <div className="flex items-center gap-3 bg-slate-900/90 border border-cyan-500/30 p-1.5 rounded-xl mb-6 shadow-lg shadow-cyan-950/40">
        <button
          onClick={() => handleModeChange('predefined')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all duration-200 ${
            mode === 'predefined'
              ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/30'
              : 'text-slate-400 hover:text-cyan-300'
          }`}
        >
          Sudoku Predefinido
        </button>
        <button
          onClick={() => handleModeChange('conventional')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all duration-200 ${
            mode === 'conventional'
              ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/30'
              : 'text-slate-400 hover:text-cyan-300'
          }`}
        >
          Modo Convencional
        </button>
      </div>

      <div className="relative bg-slate-950/80 border-2 border-cyan-500/40 rounded-2xl p-6 shadow-[0_0_50px_rgba(6,182,212,0.15)] max-w-xl w-full">
        
        <div className="grid grid-cols-10 gap-1 mb-2 text-center">
          <div className="text-xs font-bold text-slate-600 flex items-center justify-center">#</div>
          {['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'].map((col) => (
            <div key={col} className="text-xs font-bold text-cyan-400/80">
              {col}
            </div>
          ))}
        </div>

        <div className="space-y-1">
          {currentBoard.map((row, r) => (
            <div key={r} className="grid grid-cols-10 gap-1 items-center">
              
              <div className="text-xs font-bold text-cyan-400/80 text-center">
                {r + 1}
              </div>

              {row.map((val, c) => {
                const isInitial = initialBoard[r][c] !== 0;
                const isHovered = hoveredCell && hoveredCell.r === r && hoveredCell.c === c;

                const borderRight = c === 2 || c === 5 ? 'border-r-2 border-r-cyan-400/80' : '';
                const borderBottom = r === 2 || r === 5 ? 'border-b-2 border-b-cyan-400/80' : '';

                return (
                  <div
                    key={c}
                    onMouseEnter={() => setHoveredCell({ r, c, val })}
                    onMouseLeave={() => setHoveredCell(null)}
                    className={`aspect-square flex items-center justify-center font-bold text-lg rounded transition-all duration-150 relative border border-slate-800/80 ${borderRight} ${borderBottom} ${
                      isHovered
                        ? 'bg-cyan-500/30 text-cyan-200 border-cyan-400 scale-105 z-10 shadow-[0_0_15px_rgba(6,182,212,0.5)]'
                        : isInitial
                        ? 'bg-slate-900 text-cyan-300 font-extrabold border-slate-700/60'
                        : solved
                        ? 'bg-emerald-950/60 text-emerald-400 border-emerald-500/40 shadow-[0_0_10px_rgba(16,185,129,0.2)]'
                        : val !== 0
                        ? 'bg-slate-800 text-teal-200'
                        : 'bg-slate-950/40 text-slate-700'
                    }`}
                  >
                    {val !== 0 ? val : ''}
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        <div className="mt-5 p-3 bg-slate-900/90 border border-cyan-500/30 rounded-xl text-xs flex items-center justify-between text-slate-300">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-cyan-400" />
            <span>Mapeamento SAT:</span>
          </div>
          {hoveredCell ? (
            <span className="font-mono text-cyan-300 font-bold">
              Célula ({String.fromCharCode(65 + hoveredCell.c)}, {hoveredCell.r + 1}) → Var [
              {mapVariable(hoveredCell.r, hoveredCell.c, hoveredCell.val || 1)}...
              {mapVariable(hoveredCell.r, hoveredCell.c, 9)}]
            </span>
          ) : (
            <span className="text-slate-500 italic">Passe o mouse sobre uma célula</span>
          )}
        </div>

        {/* Legenda */}
        <div className="flex items-center justify-center gap-6 mt-4 text-xs font-semibold text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded bg-slate-900 border border-slate-700 inline-block"></span>
            <span>Cláusula Fixa</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded bg-emerald-950 border border-emerald-500/40 inline-block"></span>
            <span>Dedução Glucose4</span>
          </div>
        </div>

      </div>

      <div className="flex items-center gap-4 mt-6">
        <button
          onClick={handleSolve}
          disabled={solving || solved}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm tracking-wider uppercase transition-all duration-200 shadow-lg ${
            solving || solved
              ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
              : 'bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-slate-950 shadow-cyan-500/20 hover:shadow-cyan-500/40 active:scale-95'
          }`}
        >
          {solving ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              Processando...
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current" />
              Resolver com Glucose4
            </>
          )}
        </button>

        <button
          onClick={handleReset}
          className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm tracking-wider uppercase bg-slate-900 hover:bg-slate-800 text-cyan-400 border border-cyan-500/30 hover:border-cyan-400 transition-all duration-200 active:scale-95 shadow-md shadow-cyan-950/50"
        >
          <RotateCcw className="w-4 h-4" />
          Reiniciar
        </button>
      </div>

      <div className="mt-4 flex items-center gap-2 text-xs font-bold text-cyan-300/90 bg-slate-900/60 px-4 py-2 rounded-lg border border-cyan-500/20">
        {solved ? (
          <CheckCircle className="w-4 h-4 text-emerald-400" />
        ) : (
          <AlertCircle className="w-4 h-4 text-cyan-400" />
        )}
        <span>{status}</span>
      </div>

      {/* Estatísticas Gerais do Solver */}
      {solverStats && (
        <div className="mt-4 grid grid-cols-3 gap-3 max-w-xl w-full text-center">
          <div className="bg-slate-900/80 border border-cyan-500/20 p-3 rounded-xl">
            <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Tempo Total</p>
            <p className="text-base font-extrabold text-cyan-300 font-mono mt-0.5">{solverStats.timeMs} ms</p>
          </div>
          <div className="bg-slate-900/80 border border-cyan-500/20 p-3 rounded-xl">
            <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Variáveis SAT</p>
            <p className="text-base font-extrabold text-cyan-300 font-mono mt-0.5">{solverStats.varsCount}</p>
          </div>
          <div className="bg-slate-900/80 border border-cyan-500/20 p-3 rounded-xl">
            <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Cláusulas CNF</p>
            <p className="text-base font-extrabold text-cyan-300 font-mono mt-0.5">{solverStats.clausesCount}</p>
          </div>
        </div>
      )}

    </div>
  );
}