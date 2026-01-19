
export type CellValue = number | null;

export type Board = CellValue[][];

export enum Difficulty {
  EASY = 'Fácil',
  MEDIUM = 'Médio',
  HARD = 'Difícil',
  EXPERT = 'Expert'
}

export interface GameState {
  board: Board;
  initialBoard: Board;
  solution: Board;
  difficulty: Difficulty;
  mistakes: number;
  time: number;
  isPaused: boolean;
  isWon: boolean;
  selectedCell: [number, number] | null;
}

export interface Hint {
  row: number;
  col: number;
  value: number;
  explanation: string;
}
