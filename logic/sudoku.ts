
import { Board, CellValue } from '../types';

export const createEmptyBoard = (): Board => 
  Array(9).fill(null).map(() => Array(9).fill(null));

const isValid = (board: Board, row: number, col: number, num: number): boolean => {
  // Check row
  for (let x = 0; x < 9; x++) if (board[row][x] === num) return false;
  
  // Check column
  for (let x = 0; x < 9; x++) if (board[x][col] === num) return false;
  
  // Check 3x3 box
  const startRow = row - (row % 3);
  const startCol = col - (col % 3);
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (board[i + startRow][j + startCol] === num) return false;
    }
  }
  return true;
};

export const solveSudoku = (board: Board): boolean => {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (board[row][col] === null) {
        const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
        for (const num of nums) {
          if (isValid(board, row, col, num)) {
            board[row][col] = num;
            if (solveSudoku(board)) return true;
            board[row][col] = null;
          }
        }
        return false;
      }
    }
  }
  return true;
};

export const generatePuzzle = (difficulty: string): { board: Board, solution: Board } => {
  const solution = createEmptyBoard();
  solveSudoku(solution);
  
  const board = solution.map(row => [...row]);
  
  let attempts = 0;
  let cellsToRemove = 0;
  
  switch (difficulty) {
    case 'Fácil': cellsToRemove = 35; break;
    case 'Médio': cellsToRemove = 45; break;
    case 'Difícil': cellsToRemove = 55; break;
    case 'Expert': cellsToRemove = 62; break;
    default: cellsToRemove = 40;
  }

  while (attempts < cellsToRemove) {
    const row = Math.floor(Math.random() * 9);
    const col = Math.floor(Math.random() * 9);
    if (board[row][col] !== null) {
      board[row][col] = null;
      attempts++;
    }
  }
  
  return { board, solution };
};

export const checkIsCompleted = (board: Board, solution: Board): boolean => {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r][c] !== solution[r][c]) return false;
    }
  }
  return true;
};
